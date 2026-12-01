from pathlib import Path
p=Path(r"C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\three-effects.js")
s=p.read_text(encoding="utf-8")
s=s.replace('import * as THREE from "./three.module.js";','import * as THREE from "./three.module.js";\nimport { mergeGeometries } from "./BufferGeometryUtils.js";',1)
anchor='    const cameraTarget=new THREE.Vector3(0,0,0);'
chunk="""    // GPU optimization: batch the many fixed leg segments and web threads
    // by material, preserving independently animated leg GROUPS.
    function batchFixedMeshes(group, exclude=[]) {
      const bins = new Map();
      for (const child of [...group.children]) {
        if (!child.isMesh || child.isInstancedMesh || exclude.includes(child)) continue;
        if (!bins.has(child.material)) bins.set(child.material, []);
        child.updateMatrix();
        const geo = child.geometry.clone();
        geo.applyMatrix4(child.matrix);
        bins.get(child.material).push({ child, geo });
      }
      for (const [material, members] of bins) {
        if (members.length < 2) {
          for (const item of members) item.geo.dispose();
          continue;
        }
        const indexed = members.every(item => Boolean(item.geo.index));
        if (!indexed) {
          for (const item of members) item.geo.dispose();
          continue;
        }
        const merged = mergeGeometries(members.map(item => item.geo), false);
        members.forEach(item => item.geo.dispose());
        if (!merged) continue;
        const mesh = new THREE.Mesh(merged, material);
        group.add(mesh);
        for (const item of members) {
          group.remove(item.child);
          item.child.geometry.dispose();
        }
      }
    }
    for(const leg of legSets) batchFixedMeshes(leg.g);
    batchFixedMeshes(spider,[abdomen,hairMesh]);
    batchFixedMeshes(web);
    batchFixedMeshes(shockwave);
    document.documentElement.dataset.spiderBatched = "true";
"""
assert anchor in s
s=s.replace(anchor,chunk+anchor,1)
p.write_text(s,encoding="utf-8")
print("OPTIMIZED",p.stat().st_size)
