/**
 * Describing an LDES 1.0 from the document at its URL, served by a local server. The URL is not always the event stream
 * itself: it can be a page of it (NERC, CoGhent), which describes the event stream next to the page.
 */
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import http from "http";
import type { AddressInfo } from "net";
import { Ldes1Source } from "../src/sources/ldes1.ts";

const PREFIXES = `@prefix tree: <https://w3id.org/tree#> .
@prefix ldes: <https://w3id.org/ldes#> .
@prefix dct: <http://purl.org/dc/terms/> .
`;

const documents: Record<string, (base: string) => string> = {
    // A page, as NERC serves it: the event stream is <feed>, described next to the page itself
    "/page": () => `${PREFIXES}
        <> a tree:Node .
        <feed> a ldes:EventStream ;
            dct:title "A feed" ;
            ldes:timestampPath dct:modified ;
            ldes:versionOfPath dct:isVersionOf ;
            tree:view <> .`,
    // The event stream itself
    "/stream": (base) => `${PREFIXES}
        <${base}/stream> a ldes:EventStream ;
            ldes:timestampPath dct:created ;
            tree:view <${base}/stream-page> .
        <${base}/other> a ldes:EventStream .`,
    // An event stream that does not say it is one
    "/untyped": (base) => `${PREFIXES}
        <${base}/untyped> ldes:timestampPath dct:issued .`,
};

describe("describing an LDES 1.0", () => {
    const server = http.createServer((request, response) => {
        const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
        const document = documents[request.url ?? ""];
        if (!document) {
            response.writeHead(404).end();
            return;
        }
        response.writeHead(200, { "content-type": "text/turtle" }).end(document(base));
    });
    const base = () => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    beforeAll(() => new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve)));
    afterAll(() => new Promise<void>((resolve) => server.close(() => resolve())));

    const describeUrl = (path: string) => new Ldes1Source({ type: "ldes1", url: base() + path }).describe();

    test("a URL of a page is described by the event stream on that page", async () => {
        const description = await describeUrl("/page");
        expect(description.iri).toBe(base() + "/feed");
        expect(description.title).toBe("A feed");
        expect(description.timestampPath).toBe("http://purl.org/dc/terms/modified");
        expect(description.versionOfPath).toBe("http://purl.org/dc/terms/isVersionOf");
    });

    test("a URL of an event stream is that event stream, also when the document describes another one", async () => {
        const description = await describeUrl("/stream");
        expect(description.iri).toBe(base() + "/stream");
        expect(description.timestampPath).toBe("http://purl.org/dc/terms/created");
    });

    test("a URL that describes itself without saying it is an event stream is still taken as one", async () => {
        const description = await describeUrl("/untyped");
        expect(description.iri).toBe(base() + "/untyped");
        expect(description.timestampPath).toBe("http://purl.org/dc/terms/issued");
    });
});
