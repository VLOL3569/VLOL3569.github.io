// Highlight the current section in a project page's side index
(function () {
    var links = document.querySelectorAll('.p-toc a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });

    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            links.forEach(function (a) { a.classList.remove('is-active'); });
            var link = map[entry.target.id];
            if (link) link.classList.add('is-active');
        });
    }, { rootMargin: '-20% 0px -70% 0px' });

    Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) io.observe(el);
    });
})();

// Click a figure image to enlarge it. Click anywhere, press Esc or the × to close.
(function () {
    var imgs = document.querySelectorAll('.p-hero img');
    if (!imgs.length || typeof HTMLDialogElement !== 'function') return;

    var box = document.createElement('dialog');
    box.className = 'lightbox';
    box.setAttribute('aria-label', 'Enlarged figure');
    box.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close">×</button><img alt=""><p></p>';
    document.body.appendChild(box);
    var big = box.querySelector('img');
    var cap = box.querySelector('p');

    imgs.forEach(function (img) {
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        function open() {
            big.src = img.currentSrc || img.src;
            big.alt = img.alt;
            var next = img.closest('figure').nextElementSibling;
            cap.textContent = next && next.classList.contains('caption') ? next.textContent : '';
            box.showModal();
        }
        img.addEventListener('click', open);
        img.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
        });
    });

    box.addEventListener('click', function () { box.close(); });
})();

// 3D viewer. Any <figure class="viewer" data-model="path/to/file.stl"> gets an
// interactive three.js view. If the file is missing, the placeholder stays.
var THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.160.0/';

function mountViewer(fig, stage, src) {
    Promise.all([
        import(THREE_CDN + '+esm'),
        import(THREE_CDN + 'examples/jsm/loaders/STLLoader.js/+esm'),
        import(THREE_CDN + 'examples/jsm/controls/OrbitControls.js/+esm')
    ]).then(function (mods) {
        var THREE = mods[0], STLLoader = mods[1].STLLoader, OrbitControls = mods[2].OrbitControls;

        new STLLoader().load(src, function (geometry) {
            geometry.computeVertexNormals();
            geometry.center();
            geometry.computeBoundingSphere();
            var r = geometry.boundingSphere.radius;

            var scene = new THREE.Scene();
            var camera = new THREE.PerspectiveCamera(35, 1, r / 100, r * 100);
            var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            scene.add(new THREE.HemisphereLight(0xffffff, 0x888888, 1.6));
            var key = new THREE.DirectionalLight(0xffffff, 1.4);
            camera.add(key);
            key.position.set(1, 1, 2);
            scene.add(camera);

            var material = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 0.15, roughness: 0.55 });
            var mesh = new THREE.Mesh(geometry, material);
            scene.add(mesh);

            var home = new THREE.Vector3(r * 1.6, r * 0.9, r * 2.6);
            camera.position.copy(home);

            var controls = new OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.minDistance = r * 0.8;
            controls.maxDistance = r * 8;

            var empty = stage.querySelector('.viewer-empty');
            if (empty) empty.remove();
            stage.appendChild(renderer.domElement);

            function resize() {
                var w = stage.clientWidth, h = stage.clientHeight;
                renderer.setSize(w, h, false);
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
            }
            resize();
            if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);

            (function loop() {
                controls.update();
                renderer.render(scene, camera);
                requestAnimationFrame(loop);
            })();

            var resetBtn = fig.querySelector('[data-action="reset"]');
            var wireBtn = fig.querySelector('[data-action="wireframe"]');
            if (resetBtn) {
                resetBtn.disabled = false;
                resetBtn.addEventListener('click', function () {
                    camera.position.copy(home);
                    controls.target.set(0, 0, 0);
                });
            }
            if (wireBtn) {
                wireBtn.disabled = false;
                wireBtn.addEventListener('click', function () {
                    material.wireframe = !material.wireframe;
                    wireBtn.setAttribute('aria-pressed', material.wireframe);
                });
            }
        }, undefined, function (err) {
            console.warn('3D model not loaded:', src, err);
        });
    }).catch(function (err) {
        console.warn('three.js failed to load', err);
    });
}

document.querySelectorAll('.viewer[data-model]').forEach(function (fig) {
    var stage = fig.querySelector('.viewer-stage');
    if (stage) mountViewer(fig, stage, fig.getAttribute('data-model'));
});
