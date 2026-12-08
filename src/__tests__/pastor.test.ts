import { describe, it, expect } from 'vitest';
import { buildPastorBulkUri, buildTuxmatePresetJson, resolveTargetPackages } from '../lib/pastor';

describe('Pastor Bulk Install integration', () => {
    it('builds pastor://bulk-install URI for selected apps', () => {
        const uri = buildPastorBulkUri('arch', new Set(['firefox', 'vlc']));
        expect(uri.startsWith('pastor://bulk-install?pkgs=')).toBe(true);
        expect(uri.endsWith('&source=arch')).toBe(true);
    });

    it('builds valid JSON preset for Pastor importer', () => {
        const json = buildTuxmatePresetJson('flatpak', new Set(['firefox']));
        const parsed = JSON.parse(json);
        expect(parsed.distro).toBe('flatpak');
        expect(Array.isArray(parsed.packages)).toBe(true);
        expect(resolveTargetPackages('flatpak', new Set(['firefox'])).length).toBeGreaterThan(0);
    });
});
