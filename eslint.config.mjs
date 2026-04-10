import nextConfig from "eslint-config-next"

const eslintConfig = [
  ...nextConfig,
  {
    ignores: ["components/ui/**"],
  },
]

export default eslintConfig
