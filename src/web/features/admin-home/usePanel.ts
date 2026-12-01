"use client";

import { useState } from "react";
import type { PanelLoad, PanelSource } from "./model";

export function usePanel<T>(source: PanelSource<T>): readonly [PanelLoad<T>, () => void] {
  const [state, setState] = useState<PanelLoad<T>>(source.initial);
  const reload = () => {
    setState({ status: "loading" });
    void source.reload().then(setState, () => {
      setState({ status: "error" });
    });
  };
  return [state, reload];
}
