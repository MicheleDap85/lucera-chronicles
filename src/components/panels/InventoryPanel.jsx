import React from "react";

export function InventoryPanel({
  inventory,
  onUsePotion,
  onUseMegapotion,
  onClose,
}) {
  return (
    <div className="side-panel inventory-panel">
      <div className="side-panel-header">
        <h2>Inventario</h2>
        <button onClick={onClose}>X</button>
      </div>

      <div className="side-panel-body">
        {/* POZIONI */}
        <p>Pozioni: {inventory.potion}</p>
        <button onClick={onUsePotion}>Usa Pozione (+10 HP)</button>

        {/* MEGAPOZIONI */}
        <p>Megapozioni: {inventory.megapotion}</p>
        <button onClick={onUseMegapotion}>Usa Megapozione (HP completi)</button>

        {/* ARMI */}
        <p>Spade: {inventory.sword}</p>
        <p>Scudi: {inventory.shield}</p>
      </div>
    </div>
  );
}
