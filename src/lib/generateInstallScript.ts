// Main entry point for generating install scripts.
// Each distro has its own module - keeps things sane.

import { distros, type DistroId } from './data';
import {
    getSelectedPackages,
    generateArchScript,
    generateFlatpakScript,
} from './scripts';

interface ScriptOptions {
    distroId: DistroId;
    selectedAppIds: Set<string>;
    helper?: 'yay' | 'paru';
}

// The full fancy script with progress bars and all that jazz
export function generateInstallScript(options: ScriptOptions): string {
    const { distroId, selectedAppIds, helper = 'yay' } = options;
    const distro = distros.find(d => d.id === distroId);

    if (!distro) return '#!/bin/bash\necho "Error: Unknown distribution"\nexit 1';

    const packages = getSelectedPackages(selectedAppIds, distroId);
    if (packages.length === 0) return '#!/bin/bash\necho "No packages selected"\nexit 0';

    switch (distroId) {
        case 'arch': return generateArchScript(packages, helper);
        case 'flatpak': return generateFlatpakScript(packages);
        default: return '#!/bin/bash\necho "Unsupported distribution"\nexit 1';
    }
}

// Quick one-liner for copy-paste warriors
export function generateSimpleCommand(selectedAppIds: Set<string>, distroId: DistroId): string {
    const packages = getSelectedPackages(selectedAppIds, distroId);
    if (packages.length === 0) return '# No packages selected';

    const nativePackages = packages.filter(p => p.method === 'native');
    const npmPackages = packages.filter(p => p.method === 'npm');
    const scriptPackages = packages.filter(p => p.method === 'script');
    const parts: string[] = [];

    if (nativePackages.length > 0) {
        const pkgList = nativePackages.map(p => p.pkg).join(' ');
        switch (distroId) {
            case 'arch': parts.push(`sudo pacman -S --needed --noconfirm ${pkgList}`); break;
            case 'flatpak': parts.push(`flatpak install flathub -y ${pkgList}`); break;
            default: parts.push(`# Install: ${pkgList}`);
        }
    }
    if (npmPackages.length > 0) parts.push(`npm install -g ${npmPackages.map(p => p.pkg).join(' ')}`);
    if (scriptPackages.length > 0) parts.push(scriptPackages.map(p => p.pkg).join(' && '));
    return parts.join(' &&\n');
}
