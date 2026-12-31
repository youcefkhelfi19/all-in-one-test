const TOOLS = [
  { name: 'Keyboard', open: () => window.tools.openKeyboard(), icon: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>' },
  { name: 'Screen', open: () => window.tools.openScreen(), icon: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>' },
  { name: 'Camera', open: () => window.tools.openCamera(), icon: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>' },
  { name: 'USB ports', open: () => window.tools.openUsb(), icon: '<path d="M9 8V3h6v5M7 8h10v7a5 5 0 0 1-10 0zM12 20v2M11 5h.01M13 5h.01"/>' },
  { name: 'Battery', open: () => window.tools.openBattery(), icon: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 11v2M6 10v4M10 10v4M14 10v4"/>' },
  { name: 'Speakers', open: () => window.tools.openSpeaker(), icon: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12"/>' },
  { name: 'Wi-Fi', open: () => window.tools.openWifi(), icon: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.500 16a5 5 0 0 1 7 0M12 19.5h.01"/>' }
];

const home = document.getElementById('home');
const toolView = document.getElementById('tool');

function openTool(tool) {
  document.getElementById('tool-title').textContent = `${tool.name} test`;
  document.getElementById('tool-body').textContent = 'This test is not built yet.';
  home.hidden = true;
  toolView.hidden = false;
}

for (const tool of TOOLS) {
  const button = document.createElement('button');
  button.className = 'tool';
  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${tool.icon}</svg><span>${tool.name}</span>`;
  button.addEventListener('click', () => (tool.open ? tool.open() : openTool(tool)));
  document.getElementById('tools').appendChild(button);
}

document.getElementById('linkedin').addEventListener('click', () => window.tools.openLinkedIn());

document.getElementById('back').addEventListener('click', () => {
  toolView.hidden = true;
  home.hidden = false;
});
