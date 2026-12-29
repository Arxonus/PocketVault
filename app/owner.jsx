"use client";
import { useState } from "react";
import Gallery from "./gallery";
import Vault from "./vault";
export default function OwnerHome({ signOut }) {
  const [catalog, showCatalog] = useState(false);
  const swap = () => {
    window.scrollTo(0, 0);
    showCatalog(!catalog);
  };
  return catalog ? (
    <Gallery onManage={swap} />
  ) : (
    <Vault signOut={signOut} onCatalog={swap} />
  );
}
