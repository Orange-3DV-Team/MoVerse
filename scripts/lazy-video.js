// Lazy-load videos + tile-selection interaction for roaming gallery.
// Tiles are input-image selectors; clicking promotes the scene to the featured player.

(() => {

  // -----------------------------------------------------------------
  // 1. Video hydration: convert data-src-* to <source> elements
  // -----------------------------------------------------------------

  function hydrate(video) {
    if (video.dataset.hydrated) return;
    video.dataset.hydrated = '1';

    const webm = video.dataset.srcWebm;
    const mp4  = video.dataset.srcMp4;

    if (webm) {
      const s = document.createElement('source');
      s.src = webm; s.type = 'video/webm';
      video.appendChild(s);
    }
    if (mp4) {
      const s = document.createElement('source');
      s.src = mp4; s.type = 'video/mp4';
      video.appendChild(s);
    }
    video.load();
  }

  function swapSources(video, mp4, webm) {
    video.pause();
    video.innerHTML = '';
    video.removeAttribute('data-hydrated');
    if (webm) {
      const s = document.createElement('source');
      s.src = webm; s.type = 'video/webm';
      video.appendChild(s);
    }
    if (mp4) {
      const s = document.createElement('source');
      s.src = mp4; s.type = 'video/mp4';
      video.appendChild(s);
    }
    video.load();
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  }

  // Hide placeholder if video plays successfully
  function bindPlaceholderToggle(video) {
    const wrap = video.parentElement;
    const placeholder = wrap && wrap.querySelector('.video-placeholder');
    if (!placeholder) return;
    video.addEventListener('loadeddata', () => {
      if (video.readyState >= 2 && video.videoWidth > 0) {
        placeholder.style.display = 'none';
      }
    });
    video.addEventListener('error', () => { placeholder.style.display = ''; });
  }

  // Hero video: load immediately
  const heroVideo = document.getElementById('hero-video');
  if (heroVideo) {
    bindPlaceholderToggle(heroVideo);
    hydrate(heroVideo);
  }

  // Featured video: setup placeholder toggle
  const featuredVideo = document.getElementById('featured-video');
  if (featuredVideo) bindPlaceholderToggle(featuredVideo);

  // -----------------------------------------------------------------
  // 2. Tile selection → featured player swap
  // -----------------------------------------------------------------

  const roamTerminalTitle = document.getElementById('roam-terminal-title');
  const roamItems = document.querySelectorAll('#roam-grid .roam-item');

  function selectRoamItem(item) {
    roamItems.forEach(t => t.classList.remove('active'));
    item.classList.add('active');

    if (featuredVideo) {
      swapSources(featuredVideo, item.dataset.mp4);
    }

    if (roamTerminalTitle) {
      roamTerminalTitle.textContent = '~/roam/' + (item.dataset.scene || 'scene') + '.mp4';
    }
  }

  roamItems.forEach(item => {
    item.addEventListener('click', () => selectRoamItem(item));
  });

  const firstRoamItem = document.querySelector('#roam-grid .roam-item');
  if (firstRoamItem) selectRoamItem(firstRoamItem);

  // -----------------------------------------------------------------
  // 4. Copy BibTeX
  // -----------------------------------------------------------------

  document.querySelectorAll('[data-copy-target]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const target = document.getElementById(btn.dataset.copyTarget);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        const original = btn.textContent;
        btn.classList.add('copied');
        btn.textContent = 'COPIED ✓';
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.textContent = original;
        }, 1500);
      } catch (err) {
        console.warn('clipboard write failed', err);
      }
    });
  });

  // -----------------------------------------------------------------
  // 5. Lazy-load scaffold iframe when §04 scrolls into view
  // -----------------------------------------------------------------

  const scaffoldIframe = document.getElementById('splat-viewer-stage2');

  if (scaffoldIframe && !scaffoldIframe.src && scaffoldIframe.dataset.src) {
    const scaffoldObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          scaffoldIframe.src = scaffoldIframe.dataset.src;
          observer.disconnect();
        }
      });
    }, { rootMargin: '200px' });  // start loading 200px before visible
    scaffoldObserver.observe(scaffoldIframe);
  }

  // -----------------------------------------------------------------
  // 6. Scaffold selector: click thumbnail → swap iframe PLY
  // -----------------------------------------------------------------

  const scaffoldThumbs = document.querySelectorAll('#scaffold-selector .scaffold-tile');
  const scaffoldTitle  = document.getElementById('scaffold-terminal-title');

  scaffoldThumbs.forEach((thumb) => {
    thumb.addEventListener('click', () => {
      scaffoldThumbs.forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');

      const plyPath = thumb.dataset.ply;
      const sceneName = thumb.dataset.name;

      if (scaffoldIframe) {
        scaffoldIframe.src = 'splat-viewer-spark.html?url=' + plyPath;
      }
      if (scaffoldTitle) {
        scaffoldTitle.textContent = '~/scaffold/' + sceneName + '.ply — drag to rotate, scroll to zoom';
      }
    });
  });
})();
