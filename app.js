// --- Mock Data (Replace with GitHub API fetches) ---
const portfolioData = [
    {
        id: '1',
        name: 'neural-net-visualizer',
        desc: 'WebGL based neural network layer explorer.',
        pagesUrl: 'https://github.io/yourname/neural-net-visualizer',
        branches: [
            { id: 'main', y: 50, color: '#fff', desc: 'Production branch. Stable releases only.' },
            { id: 'feat/webgl-shader', y: 150, color: '#aaa', desc: 'Experimenting with custom fragment shaders for performance.' }
        ],
        commits: [
            { x: 50, y: 50, branch: 'main', msg: 'init commit' },
            { x: 150, y: 50, branch: 'main', msg: 'setup build' },
            { x: 150, y: 150, branch: 'feat/webgl-shader', msg: 'branch off main', isMerge: false },
            { x: 250, y: 150, branch: 'feat/webgl-shader', msg: 'write shaders' },
            { x: 350, y: 50, branch: 'main', msg: 'update docs' },
            { x: 450, y: 50, branch: 'main', msg: 'merge feat/webgl-shader', isMerge: true, fromY: 150 }
        ]
    },
    {
        id: '2',
        name: 'minimal-portfolio',
        desc: 'Dark monochrome SPA.',
        pagesUrl: null, // No pages link for this one
        branches: [{ id: 'main', y: 50, color: '#fff', desc: 'Primary deployment line.' }],
        commits: [
            { x: 50, y: 50, branch: 'main', msg: 'init' },
            { x: 200, y: 50, branch: 'main', msg: 'add dark theme' }
        ]
    }
];

// --- View Router ---
function switchView(viewName, repoId = null) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    
    if (viewName === 'list') {
        document.getElementById('view-list').classList.add('active');
    } else if (viewName === 'detail' && repoId) {
        document.getElementById('view-detail').classList.add('active');
        renderDeepDive(repoId);
    }
}

// --- Render Page 1 (List) ---
function renderList() {
    const container = document.getElementById('repo-container');
    container.innerHTML = portfolioData.map(repo => `
        <div class="repo-item">
            <div class="repo-info">
                <h2 onclick="switchView('detail', '${repo.id}')">${repo.name}</h2>
                <span style="color: var(--dim)">${repo.desc}</span>
            </div>
            <div class="repo-actions">
                <button class="btn" onclick="switchView('detail', '${repo.id}')">Inspect Tree</button>
                ${repo.pagesUrl ? `<a href="${repo.pagesUrl}" target="_blank" class="btn">Launch App ↗</a>` : ''}
            </div>
        </div>
    `).join('');
}

// --- Render Page 2 (Git Tree Graphic) ---
function renderDeepDive(repoId) {
    const repo = portfolioData.find(r => r.id === repoId);
    document.getElementById('detail-title').innerText = `// ${repo.name}`;
    document.getElementById('detail-desc').innerText = repo.desc;

    // Generate Raw SVG
    let svgContent = `<svg viewBox="0 0 600 200">`;
    
    // Draw horizontal branch lines
    repo.branches.forEach(b => {
        const className = b.id === 'main' ? 'main-line' : 'branch-line';
        svgContent += `<line x1="20" y1="${b.y}" x2="580" y2="${b.y}" class="${className}" />`;
        svgContent += `<text x="20" y="${b.y - 10}" class="tree-text">${b.id}</text>`;
    });

    // Draw lines connecting commits (merges/branches)
    repo.commits.forEach(c => {
        if (c.fromY) {
            // Draw merge curve
            svgContent += `<path d="M ${c.x - 100} ${c.fromY} Q ${c.x} ${c.fromY} ${c.x} ${c.y}" class="branch-line" />`;
        }
    });

    // Draw commit nodes (circles)
    repo.commits.forEach(c => {
        const branchDesc = repo.branches.find(b => b.id === c.branch).desc;
        svgContent += `
            <circle cx="${c.x}" cy="${c.y}" r="8" class="commit" 
                onmouseover="showDetails('${c.branch}', '${c.msg}', '${branchDesc}')"
                onmouseout="clearDetails()" />
        `;
    });

    svgContent += `</svg>`;
    document.getElementById('tree-container').innerHTML = svgContent;
}

// --- Interaction Handlers ---
window.showDetails = (branch, msg, desc) => {
    document.getElementById('branch-details').innerHTML = `
        <strong>Branch:</strong> ${branch} <br>
        <strong>Commit:</strong> ${msg} <br>
        <span style="color: var(--dim)">// ${desc}</span>
    `;
}

window.clearDetails = () => {
    document.getElementById('branch-details').innerHTML = `<p style="color: var(--dim);">Hover over a commit to view branch purpose.</p>`;
}

// Initialize App
renderList();