window.renderFrame = function (f) {
  const t = f / 30; camera.position.set(...CAM.p); camera.position.x += Math.sin(t * .5) * .0; camera.fov = CAM.fov; camera.updateProjectionMatrix(); camera.up.set(0, 1, 0); camera.lookAt(...CAM.l); camera.updateMatrixWorld();
  for (const m of CARDS) { m.rotation.y = Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z); }
  renderer.setRenderTarget(rt); renderer.setClearColor('#1a1330'); renderer.clear(); renderer.render(scene, camera);
  const d = camera.position.distanceTo(new THREE.Vector3(...CAM.l)); post.uniforms.focus.value = (MODE === 'P' || MODE === 'K') ? d : d; post.uniforms.aperture.value = (MODE === 'P' || MODE === 'K') ? .05 : .55; post.uniforms.maxR.value = 20;
  renderer.setRenderTarget(null); renderer.render(pscene, pcam); return true; };
window.__ready = true;
