import type { NextConfig } from "next";

// GitHub Pages(프로젝트 사이트)로 배포할 때는 하위 경로(/reference-color-match)가 필요.
// 로컬 개발(next dev)에서는 basePath 없이 동작하도록 환경변수로 토글.
const isPages = process.env.DEPLOY_TARGET === "pages";
const repo = "reference-color-match";

const nextConfig: NextConfig = {
  output: "export", // 정적 사이트로 내보내기 (서버 불필요)
  trailingSlash: true,
  images: { unoptimized: true },
  basePath: isPages ? `/${repo}` : "",
  assetPrefix: isPages ? `/${repo}/` : "",
};

export default nextConfig;
