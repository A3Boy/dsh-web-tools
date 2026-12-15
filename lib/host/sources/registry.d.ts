import type { SpecializedSource, SpecializedPlatformId, SourceStatus, SourceSearchRequest, SourceSearchOutcome, SourceFetchOutcome } from "./types.ts";
import type { WebSearchProviderLike, WebFetchProviderLike } from "../registry.ts";
export declare class SpecializedSourceRegistry {
    private sources;
    private fallbackSearchProvider?;
    private fallbackFetchProvider?;
    private platformEnabled;
    private platformQueues;
    /**
     * Serialize native platform calls per platform (`xiaohongshu` and `x` run in
     * independent FIFO queues) so parallel tool calls never collide on a shared
     * browser tab or trigger anti-bot rate spikes.
     */
    private enqueuePlatformOp;
    registerSource(source: SpecializedSource): void;
    setPlatformEnabled(enabledMap: Record<string, boolean>): void;
    isPlatformEnabled(platform: SpecializedPlatformId): boolean;
    unregisterSource(id: SpecializedPlatformId): void;
    getSource(id: SpecializedPlatformId): SpecializedSource | undefined;
    setFallbackProviders(search?: WebSearchProviderLike, fetch?: WebFetchProviderLike): void;
    private inFlightStatus?;
    getPlatformStatuses(): Promise<SourceStatus[]>;
    routeSearch(query: string, req?: SourceSearchRequest, signal?: AbortSignal): Promise<SourceSearchOutcome>;
    search(query: string, req?: SourceSearchRequest, signal?: AbortSignal): Promise<SourceSearchOutcome>;
    routeFetch(url: string, signal?: AbortSignal): Promise<SourceFetchOutcome>;
    fetch(url: string, signal?: AbortSignal): Promise<SourceFetchOutcome>;
}
