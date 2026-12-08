import { apps, type DistroId } from './data';

/**
 * Resolves the target package names for the selected TuxMate apps and distro.
 */
export function resolveTargetPackages(distroId: DistroId, selectedAppIds: Set<string>): string[] {
    const appMap = new Map(apps.map((a) => [a.id, a]));
    const pkgs: string[] = [];

    for (const id of selectedAppIds) {
        const app = appMap.get(id);
        if (!app) continue;
        const target = app.targets[distroId];
        if (!target) continue;
        for (const token of target.split(/\s+/)) {
            const clean = token.trim();
            if (clean) pkgs.push(clean);
        }
    }

    return Array.from(new Set(pkgs));
}

/**
 * Builds a `pastor://bulk-install?pkgs=...&source=...` URI for Parch Store.
 */
export function buildPastorBulkUri(distroId: DistroId, selectedAppIds: Set<string>): string {
    const pkgs = resolveTargetPackages(distroId, selectedAppIds);
    const source = distroId === 'flatpak' ? 'flatpak' : 'arch';
    return `pastor://bulk-install?pkgs=${encodeURIComponent(pkgs.join(','))}&source=${source}`;
}

/**
 * Builds a JSON preset compatible with Pastor's Bulk Install importer.
 */
export function buildTuxmatePresetJson(distroId: DistroId, selectedAppIds: Set<string>): string {
    const packages = resolveTargetPackages(distroId, selectedAppIds);
    return JSON.stringify(
        {
            distro: distroId === 'flatpak' ? 'flatpak' : 'arch',
            packages,
        },
        null,
        2
    );
}
