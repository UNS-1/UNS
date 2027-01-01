(() => {

 const sourceByPlayer = new WeakMap();

 function setOpeningVolume(video) {
  const src = video.getAttribute('src');
  const previous = sourceByPlayer.get(video);
  sourceByPlayer.set(video, src);

  // The main player attaches its media on play and can swap quality on retry.
  // Keep any volume the viewer picked during that same viewing session.
  if (previous === undefined || (!video.dataset.movie && previous && src && previous !== src)) {
   video.volume = .5;
  }
 }

 function initializeVideos(node) {
  if (node instanceof HTMLVideoElement) setOpeningVolume(node);
  node.querySelectorAll?.('video').forEach(setOpeningVolume);
 }

 initializeVideos(document.body);
 new MutationObserver(records => {
  for (const record of records) {
   if (record.type === 'attributes') {
    if (record.target instanceof HTMLVideoElement) setOpeningVolume(record.target);
   } else {
    record.addedNodes.forEach(initializeVideos);
   }
  }
 }).observe(document.body, {childList:true, subtree:true, attributes:true, attributeFilter:['src']});
})();
