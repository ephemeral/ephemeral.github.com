// Allège public/city.glb après un export Blender : npm run optimize-city
// Le site peint les tours avec des aplats (MeshBasicMaterial, sans éclairage) : les normales ne servent à rien.
// Sans normales, les sommets partagés entre faces peuvent être fusionnés. La forme ne change pas d'un millimètre,
// les noms d'objets et de matériaux sont conservés, et aucun décodeur n'est nécessaire côté site.
import { NodeIO } from '@gltf-transform/core'
import { KHRMaterialsEmissiveStrength } from '@gltf-transform/extensions'
import { weld, dedup, prune } from '@gltf-transform/functions'
import { statSync } from 'node:fs'

const file = process.argv[2] || 'public/city.glb'
const before = statSync(file).size
const io = new NodeIO().registerExtensions([KHRMaterialsEmissiveStrength])
const doc = await io.read(file)
for (const mesh of doc.getRoot().listMeshes()) {
  for (const prim of mesh.listPrimitives()) {
    const n = prim.getAttribute('NORMAL')
    if (n) { prim.setAttribute('NORMAL', null); n.dispose() }
  }
}
await doc.transform(weld(), dedup(), prune({ keepLeaves: true }))
await io.write(file, doc)
console.log(`${file} : ${(before / 1024).toFixed(0)} Ko → ${(statSync(file).size / 1024).toFixed(0)} Ko`)
