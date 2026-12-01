import { useEffect } from "react";
import {
  buildGeoJsonLdGraph,
  type GeoJsonLdInput,
} from "../ssr/geoJsonLd";

/**
 * 管理端 / 预览用 React 组件：将与 SSR 同源的 @graph JSON-LD 注入 document.head。
 * 前台官网核心页请使用 Express SSR 的 renderGeoJsonLd / renderOralGelGeoJsonLd，勿依赖客户端异步拉取。
 */
export function GeoJsonLd(props: GeoJsonLdInput & { id?: string }) {
  const { id = "geo-jsonld-graph", ...input } = props;
  const serialized = JSON.stringify(input);

  useEffect(() => {
    const parsed = JSON.parse(serialized) as GeoJsonLdInput;
    const graph = buildGeoJsonLdGraph(parsed);
    let script = document.getElementById(id) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = id;
      document.head.appendChild(script);
    }
    script.text = JSON.stringify(graph);
    return () => {
      script?.remove();
    };
  }, [id, serialized]);

  return null;
}

export default GeoJsonLd;
