import webBrowsers from './apps/web-browsers.json';
import communication from './apps/communication.json';
import devLanguages from './apps/dev-languages.json';
import devEditors from './apps/dev-editors.json';
import devTools from './apps/dev-tools.json';
import terminal from './apps/terminal.json';
import cliTools from './apps/cli-tools.json';
import media from './apps/media.json';
import creative from './apps/creative.json';
import gaming from './apps/gaming.json';
import office from './apps/office.json';
import vpnNetwork from './apps/vpn-network.json';
import security from './apps/security.json';
import fileSharing from './apps/file-sharing.json';
import system from './apps/system.json';
import aiTools from './apps/ai-tools.json';

export type DistroId = 'ubuntu' | 'debian' | 'arch' | 'fedora' | 'opensuse' | 'nix' | 'flatpak' | 'snap' | 'homebrew';
export type UniversalTargetId = 'npm' | 'script';

export type Category =
    | 'Web Browsers'
    | 'Communication'
    | 'Dev: Languages'
    | 'Dev: Editors'
    | 'Dev: Tools'
    | 'Terminal'
    | 'CLI Tools'
    | 'Media'
    | 'Creative'
    | 'Gaming'
    | 'Office'
    | 'VPN & Network'
    | 'Security'
    | 'File Sharing'
    | 'System'
    | 'AI Tools';

export type IconDef =
    | { type: 'iconify'; set: string; name: string; color?: string }
    | { type: 'url'; url: string };

export interface Distro {
    id: DistroId;
    name: string;
    iconUrl: string;
    color: string;
    installPrefix: string;
}

export interface AppData {
    id: string;
    name: string;
    description: string;
    category: Category;
    icon: IconDef;
    targets: Partial<Record<DistroId | UniversalTargetId, string>>;
    // Markdown shown when app unavailable (same for all distros)
    unavailableReason?: string;
    note?: string;
}

export const getIconUrl = (icon: IconDef): string => {
    if (icon.type === 'url') return icon.url;
    let url = `https://api.iconify.design/${icon.set}/${icon.name}.svg`;
    if (icon.color) {
        url += `?color=${encodeURIComponent(icon.color)}`;
    }
    return url;
};

export const distros: Distro[] = [
    { id: 'arch', name: 'Parch', iconUrl: '/parch-logo.svg', color: '#00FF80', installPrefix: 'sudo pacman -S --needed --noconfirm' },
    { id: 'flatpak', name: 'Flatpak', iconUrl: 'https://api.iconify.design/simple-icons/flatpak.svg?color=%234A90D9', color: '#4A90D9', installPrefix: 'flatpak install flathub -y' },
];

export const apps: AppData[] = [
    ...(webBrowsers as AppData[]),
    ...(communication as AppData[]),
    ...(devLanguages as AppData[]),
    ...(devEditors as AppData[]),
    ...(devTools as AppData[]),
    ...(terminal as AppData[]),
    ...(cliTools as AppData[]),
    ...(media as AppData[]),
    ...(creative as AppData[]),
    ...(gaming as AppData[]),
    ...(office as AppData[]),
    ...(vpnNetwork as AppData[]),
    ...(security as AppData[]),
    ...(fileSharing as AppData[]),
    ...(system as AppData[]),
    ...(aiTools as AppData[]),
];

// Categories in display order
export const categories: Category[] = [
    'Web Browsers', 'Communication', 'Dev: Languages', 'Dev: Editors', 'Dev: Tools',
    'Terminal', 'CLI Tools', 'Media', 'Creative', 'Gaming', 'Office',
    'VPN & Network', 'Security', 'File Sharing', 'System', 'AI Tools'
];

// Get apps by category
export const getAppsByCategory = (category: Category): AppData[] => {
    return apps.filter(app => app.category === category);
};

// Check if app is available for distro
export const isAppAvailable = (app: AppData, distro: DistroId): boolean => {
    return (distro in app.targets) ||
        ('npm' in app.targets) ||
        ('script' in app.targets);
};

// Get packages that have Nix targets (for experimental Nix generator)
export function getNixPackages(selectedAppIds: Set<string>): { app: AppData; pkg: string }[] {
    return Array.from(selectedAppIds)
        .map(id => apps.find(a => a.id === id))
        .filter((app): app is AppData => !!app && !!app.targets.nix)
        .map(app => ({ app, pkg: app.targets.nix! }));
}

// Check if any selected app has Nix target (for experimental Nix generator)
export function hasNixPackages(selectedAppIds: Set<string>): boolean {
    return Array.from(selectedAppIds).some(id => {
        const app = apps.find(a => a.id === id);
        return app?.targets.nix !== undefined;
    });
}

// Note: For command generation, use useLinuxInit().generatedCommand or generateInstallScript()
