import { evaluate, type EvaluateOptions } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";

export async function compileMdx(source: string, rehypePlugins?: EvaluateOptions["rehypePlugins"]) {
  // MDX is executable content, authored locally and compiled only during static export.
  const { default: Content } = await evaluate(source, { ...runtime, development: false, rehypePlugins });
  return Content;
}
