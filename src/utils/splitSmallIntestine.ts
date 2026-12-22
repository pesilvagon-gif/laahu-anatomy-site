/**
 * Divisão topológica do intestino delgado pós-duodenal (malha `jejunum` do GLB)
 * em **jejuno** (~40%, 2/5 proximais) e **íleo** (~60%, 3/5 distais).
 *
 * A malha original é um único tubo contínuo e manifold com duas bordas abertas:
 *  - borda proximal: flexura duodenojejunal (superior e à esquerda; +X = esquerda
 *    anatômica, +Y = superior);
 *  - borda distal: junção ileocecal (inferior e à direita).
 *
 * O corte usa distância geodésica na superfície (Dijkstra multi-fonte a partir dos
 * vértices da borda proximal) e ordena os triângulos pela distância média dos seus
 * vértices. Os primeiros 40% dos triângulos formam o jejuno e os 60% restantes o
 * íleo, produzindo um único corte transversal ao tubo, sem fragmentar a malha e
 * preservando todos os atributos por vértice (posição, normal etc.).
 */

export interface SplitAttributeInput {
  array: ArrayLike<number>;
  itemSize: number;
}

export interface SmallIntestineGeometryData {
  /** Atributos por vértice; obrigatoriamente inclui `position` (itemSize 3). */
  attributes: Record<string, SplitAttributeInput>;
  /** Índices dos triângulos; se ausente, assume-se geometria não indexada. */
  index?: ArrayLike<number> | null;
}

export interface SplitMeshPart {
  /** Atributos compactados apenas com os vértices usados pela parte. */
  attributes: Record<string, Float32Array>;
  index: Uint32Array;
  vertexCount: number;
  triangleCount: number;
}

export interface SmallIntestineVascularHints {
  /** Pontos 3D (x,y,z) de artérias/veias jejunais dedicadas, quando presentes no GLB. */
  jejunalVesselPoints?: ArrayLike<number>[];
  /** Pontos 3D (x,y,z) de artérias/veias ileais ou ileocólica, quando presentes no GLB. */
  ilealVesselPoints?: ArrayLike<number>[];
  /** Fração mínima permitida para o jejuno no alinhamento vascular (padrão 0.32). */
  minJejunumFraction?: number;
  /** Fração máxima permitida para o jejuno no alinhamento vascular (padrão 0.48). */
  maxJejunumFraction?: number;
}

export interface SmallIntestineSplitStats {
  totalTriangles: number;
  jejunumTriangles: number;
  ileumTriangles: number;
  jejunumFraction: number;
  alignmentMode: "vascular-guided" | "geodesic-sma";
  proximalLoopCenter: [number, number, number];
  distalLoopCenter: [number, number, number] | null;
  cutoffDistance: number;
  maxDistance: number;
}

export interface SmallIntestineSplitResult {
  jejunum: SplitMeshPart;
  ileum: SplitMeshPart;
  stats: SmallIntestineSplitStats;
}

/** Proporção proximal do intestino delgado atribuída ao jejuno (2/5). */
export const DEFAULT_JEJUNUM_FRACTION = 0.4;

interface BoundaryLoop {
  vertices: number[];
  center: [number, number, number];
}

class MinDistanceHeap {
  private readonly distances: number[] = [];
  private readonly vertices: number[] = [];

  get size(): number {
    return this.vertices.length;
  }

  push(distance: number, vertex: number): void {
    let index = this.vertices.length;
    this.distances.push(distance);
    this.vertices.push(vertex);
    while (index > 0) {
      const parent = (index - 1) >> 1;
      if (this.distances[parent] <= this.distances[index]) break;
      this.swap(parent, index);
      index = parent;
    }
  }

  pop(): { distance: number; vertex: number } | null {
    if (this.vertices.length === 0) return null;
    const top = { distance: this.distances[0], vertex: this.vertices[0] };
    const lastDistance = this.distances.pop() as number;
    const lastVertex = this.vertices.pop() as number;
    if (this.vertices.length > 0) {
      this.distances[0] = lastDistance;
      this.vertices[0] = lastVertex;
      let index = 0;
      const length = this.vertices.length;
      while (true) {
        const left = index * 2 + 1;
        const right = left + 1;
        let smallest = index;
        if (left < length && this.distances[left] < this.distances[smallest]) {
          smallest = left;
        }
        if (right < length && this.distances[right] < this.distances[smallest]) {
          smallest = right;
        }
        if (smallest === index) break;
        this.swap(index, smallest);
        index = smallest;
      }
    }
    return top;
  }

  private swap(a: number, b: number): void {
    const distance = this.distances[a];
    this.distances[a] = this.distances[b];
    this.distances[b] = distance;
    const vertex = this.vertices[a];
    this.vertices[a] = this.vertices[b];
    this.vertices[b] = vertex;
  }
}

export function splitSmallIntestineMesh(
  data: SmallIntestineGeometryData,
  options: {
    jejunumFraction?: number;
    vascularHints?: SmallIntestineVascularHints;
  } = {}
): SmallIntestineSplitResult {
  const jejunumFraction = options.jejunumFraction ?? DEFAULT_JEJUNUM_FRACTION;
  if (!(jejunumFraction > 0 && jejunumFraction < 1)) {
    throw new Error("jejunumFraction deve estar entre 0 e 1.");
  }

  const positionAttr = data.attributes.position;
  if (!positionAttr || positionAttr.itemSize !== 3) {
    throw new Error("Atributo 'position' (itemSize 3) é obrigatório.");
  }
  const position = positionAttr.array;
  const vertexCount = Math.floor(position.length / 3);
  if (vertexCount < 3) {
    throw new Error("Malha sem vértices suficientes para divisão.");
  }

  let indices: ArrayLike<number>;
  if (data.index) {
    if (data.index.length % 3 !== 0) {
      throw new Error("Índices não formam triângulos completos.");
    }
    indices = data.index;
  } else {
    const sequentialLength = vertexCount - (vertexCount % 3);
    const sequential = new Uint32Array(sequentialLength);
    for (let i = 0; i < sequentialLength; i++) sequential[i] = i;
    indices = sequential;
  }
  const triangleCount = indices.length / 3;
  if (triangleCount < 2) {
    throw new Error("Malha sem triângulos suficientes para divisão.");
  }

  for (const [name, attr] of Object.entries(data.attributes)) {
    if (attr.array.length < vertexCount * attr.itemSize) {
      throw new Error(`Atributo '${name}' com tamanho insuficiente.`);
    }
  }

  // 1. Adjacência ponderada por comprimento de aresta e contagem de uso das arestas.
  const adjacency: number[][] = Array.from({ length: vertexCount }, () => []);
  const edgeUse = new Map<number, number>();
  for (let t = 0; t < triangleCount; t++) {
    const ia = indices[t * 3];
    const ib = indices[t * 3 + 1];
    const ic = indices[t * 3 + 2];
    if (
      ia < 0 ||
      ib < 0 ||
      ic < 0 ||
      ia >= vertexCount ||
      ib >= vertexCount ||
      ic >= vertexCount
    ) {
      throw new Error(`Triângulo ${t} com índice de vértice inválido.`);
    }
    const corners = [ia, ib, ic];
    for (let k = 0; k < 3; k++) {
      const a = corners[k];
      const b = corners[(k + 1) % 3];
      if (a === b) continue;
      const key = a < b ? a * vertexCount + b : b * vertexCount + a;
      const used = edgeUse.get(key);
      if (used === undefined) {
        edgeUse.set(key, 1);
        const weight = Math.hypot(
          position[a * 3] - position[b * 3],
          position[a * 3 + 1] - position[b * 3 + 1],
          position[a * 3 + 2] - position[b * 3 + 2]
        );
        adjacency[a].push(b, weight);
        adjacency[b].push(a, weight);
      } else {
        edgeUse.set(key, used + 1);
      }
    }
  }

  // 2. Agrupa as arestas de borda em loops e identifica o loop proximal (superior-esquerdo).
  const boundaryAdjacency = new Map<number, number[]>();
  edgeUse.forEach((used, key) => {
    if (used !== 1) return;
    const a = Math.floor(key / vertexCount);
    const b = key % vertexCount;
    const listA = boundaryAdjacency.get(a);
    if (listA) listA.push(b);
    else boundaryAdjacency.set(a, [b]);
    const listB = boundaryAdjacency.get(b);
    if (listB) listB.push(a);
    else boundaryAdjacency.set(b, [a]);
  });
  if (boundaryAdjacency.size === 0) {
    throw new Error("Malha sem bordo aberto para ancorar o corte geodésico.");
  }

  const visitedBoundary = new Set<number>();
  const loops: BoundaryLoop[] = [];
  for (const start of boundaryAdjacency.keys()) {
    if (visitedBoundary.has(start)) continue;
    const vertices: number[] = [];
    const stack = [start];
    visitedBoundary.add(start);
    while (stack.length > 0) {
      const vertex = stack.pop() as number;
      vertices.push(vertex);
      for (const neighbor of boundaryAdjacency.get(vertex) ?? []) {
        if (!visitedBoundary.has(neighbor)) {
          visitedBoundary.add(neighbor);
          stack.push(neighbor);
        }
      }
    }
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const vertex of vertices) {
      cx += position[vertex * 3];
      cy += position[vertex * 3 + 1];
      cz += position[vertex * 3 + 2];
    }
    const n = vertices.length;
    loops.push({ vertices, center: [cx / n, cy / n, cz / n] });
  }

  // Anatomia: +Y = superior e +X = esquerda; a borda proximal (flexura duodenojejunal)
  // é a mais superior e à esquerda, enquanto a distal (junção ileocecal) é inferior-direita.
  const loopScore = (loop: BoundaryLoop): number => loop.center[1] + 0.25 * loop.center[0];
  let proximalLoop = loops[0];
  let proximalScore = loopScore(proximalLoop);
  for (let i = 1; i < loops.length; i++) {
    const score = loopScore(loops[i]);
    if (score > proximalScore) {
      proximalLoop = loops[i];
      proximalScore = score;
    }
  }
  let distalLoop: BoundaryLoop | null = null;
  let distalScore = Infinity;
  for (const loop of loops) {
    if (loop === proximalLoop) continue;
    const score = loopScore(loop);
    if (score < distalScore) {
      distalLoop = loop;
      distalScore = score;
    }
  }

  // 3. Dijkstra multi-fonte a partir dos vértices da borda proximal.
  const distances = new Float64Array(vertexCount).fill(Infinity);
  const heap = new MinDistanceHeap();
  for (const vertex of proximalLoop.vertices) {
    if (distances[vertex] === 0) continue;
    distances[vertex] = 0;
    heap.push(0, vertex);
  }
  while (heap.size > 0) {
    const current = heap.pop() as { distance: number; vertex: number };
    const u = current.vertex;
    if (current.distance > distances[u]) continue;
    const neighbors = adjacency[u];
    for (let k = 0; k < neighbors.length; k += 2) {
      const v = neighbors[k];
      const next = current.distance + neighbors[k + 1];
      if (next < distances[v]) {
        distances[v] = next;
        heap.push(next, v);
      }
    }
  }

  // 4. Distância geodésica média por triângulo e ordenação determinística.
  const orderedTriangles = new Uint32Array(triangleCount);
  const triangleDistance = new Float64Array(triangleCount);
  let maxDistance = 0;
  for (let t = 0; t < triangleCount; t++) {
    orderedTriangles[t] = t;
    const a = indices[t * 3];
    const b = indices[t * 3 + 1];
    const c = indices[t * 3 + 2];
    const distance = (distances[a] + distances[b] + distances[c]) / 3;
    if (!Number.isFinite(distance)) {
      throw new Error(`Triângulo ${t} desconectado da borda proximal.`);
    }
    triangleDistance[t] = distance;
    if (distance > maxDistance) maxDistance = distance;
  }
  orderedTriangles.sort(
    (x, y) => triangleDistance[x] - triangleDistance[y] || x - y
  );

  const defaultJejunumCount = Math.min(
    triangleCount - 1,
    Math.max(1, Math.round(triangleCount * jejunumFraction))
  );

  // 4b. Quando o GLB dispõe de malhas separadas de vasos jejunais e ileais,
  // escolhe o único ponto de corte contínuo ao longo da ordem geodésica que melhor
  // separa os triângulos mais próximos aos vasos jejunais dos mais próximos aos ileais,
  // mantendo-se na faixa anatômica clássica (~40%/60%, sem criar ilhas/manchas).
  let jejunumTriangleCount = defaultJejunumCount;
  let alignmentMode: "vascular-guided" | "geodesic-sma" = "geodesic-sma";
  const hints = options.vascularHints;
  const jejunalSets = (hints?.jejunalVesselPoints ?? []).filter((arr) => arr.length >= 3);
  const ilealSets = (hints?.ilealVesselPoints ?? []).filter((arr) => arr.length >= 3);

  if (jejunalSets.length > 0 && ilealSets.length > 0) {
    const samplePoints = (sets: ArrayLike<number>[], maxSamples = 256): Float32Array => {
      let totalPts = 0;
      for (const arr of sets) totalPts += Math.floor(arr.length / 3);
      const step = Math.max(1, Math.floor(totalPts / maxSamples));
      const out: number[] = [];
      let seen = 0;
      for (const arr of sets) {
        const count = Math.floor(arr.length / 3);
        for (let i = 0; i < count; i++) {
          if (seen % step === 0) {
            out.push(arr[i * 3], arr[i * 3 + 1], arr[i * 3 + 2]);
          }
          seen++;
        }
      }
      return new Float32Array(out);
    };

    const minDistSq = (px: number, py: number, pz: number, pts: Float32Array): number => {
      let best = Infinity;
      for (let i = 0; i < pts.length; i += 3) {
        const dx = px - pts[i];
        const dy = py - pts[i + 1];
        const dz = pz - pts[i + 2];
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < best) best = d2;
      }
      return best;
    };

    const jejPts = samplePoints(jejunalSets);
    const ilePts = samplePoints(ilealSets);
    const minFrac = Math.max(0.15, hints?.minJejunumFraction ?? 0.32);
    const maxFrac = Math.min(0.65, hints?.maxJejunumFraction ?? 0.48);
    const minIdx = Math.max(1, Math.round(triangleCount * minFrac));
    const maxIdx = Math.min(triangleCount - 1, Math.round(triangleCount * maxFrac));

    // Prefixo de concordância: +1 se o triângulo está mais próximo dos vasos jejunais, -1 se dos ileais.
    let prefix = 0;
    let bestScore = -Infinity;
    let bestIdx = defaultJejunumCount;
    for (let i = 0; i < triangleCount; i++) {
      const t = orderedTriangles[i];
      const a = indices[t * 3];
      const b = indices[t * 3 + 1];
      const c = indices[t * 3 + 2];
      const cx = (position[a * 3] + position[b * 3] + position[c * 3]) / 3;
      const cy = (position[a * 3 + 1] + position[b * 3 + 1] + position[c * 3 + 1]) / 3;
      const cz = (position[a * 3 + 2] + position[b * 3 + 2] + position[c * 3 + 2]) / 3;
      const dj = minDistSq(cx, cy, cz, jejPts);
      const di = minDistSq(cx, cy, cz, ilePts);
      prefix += dj <= di ? 1 : -1;

      const candidateCount = i + 1;
      if (candidateCount >= minIdx && candidateCount <= maxIdx) {
        // Leve regularização toward 40% para desempate estável
        const fracDiff = Math.abs(candidateCount / triangleCount - jejunumFraction);
        const score = prefix - fracDiff * triangleCount * 0.05;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = candidateCount;
        }
      }
    }
    jejunumTriangleCount = bestIdx;
    alignmentMode = "vascular-guided";
  }

  const cutoffDistance = triangleDistance[orderedTriangles[jejunumTriangleCount - 1]];

  const isJejunum = new Uint8Array(triangleCount);
  for (let i = 0; i < jejunumTriangleCount; i++) {
    isJejunum[orderedTriangles[i]] = 1;
  }

  // 5. Compacta vértices e atributos de cada parte, preservando o winding original.
  const buildPart = (wantJejunum: boolean): SplitMeshPart => {
    const remap = new Int32Array(vertexCount).fill(-1);
    const selectedTriangleCount = wantJejunum
      ? jejunumTriangleCount
      : triangleCount - jejunumTriangleCount;
    const outIndices = new Uint32Array(selectedTriangleCount * 3);
    let outVertexCount = 0;
    let cursor = 0;
    for (let t = 0; t < triangleCount; t++) {
      if ((isJejunum[t] === 1) !== wantJejunum) continue;
      for (let k = 0; k < 3; k++) {
        const original = indices[t * 3 + k];
        let mapped = remap[original];
        if (mapped === -1) {
          mapped = outVertexCount;
          outVertexCount++;
          remap[original] = mapped;
        }
        outIndices[cursor] = mapped;
        cursor++;
      }
    }

    const outAttributes: Record<string, Float32Array> = {};
    for (const [name, attr] of Object.entries(data.attributes)) {
      const itemSize = attr.itemSize;
      const source = attr.array;
      const target = new Float32Array(outVertexCount * itemSize);
      for (let original = 0; original < vertexCount; original++) {
        const mapped = remap[original];
        if (mapped === -1) continue;
        const sourceBase = original * itemSize;
        const targetBase = mapped * itemSize;
        for (let c = 0; c < itemSize; c++) {
          target[targetBase + c] = source[sourceBase + c];
        }
      }
      outAttributes[name] = target;
    }

    return {
      attributes: outAttributes,
      index: outIndices,
      vertexCount: outVertexCount,
      triangleCount: selectedTriangleCount
    };
  };

  const jejunum = buildPart(true);
  const ileum = buildPart(false);

  return {
    jejunum,
    ileum,
    stats: {
      totalTriangles: triangleCount,
      jejunumTriangles: jejunum.triangleCount,
      ileumTriangles: ileum.triangleCount,
      jejunumFraction: jejunum.triangleCount / triangleCount,
      alignmentMode,
      proximalLoopCenter: proximalLoop.center,
      distalLoopCenter: distalLoop ? distalLoop.center : null,
      cutoffDistance,
      maxDistance
    }
  };
}
