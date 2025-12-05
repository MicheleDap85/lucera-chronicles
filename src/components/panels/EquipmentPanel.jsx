import React from "react";

export function EquipmentPanel({
  inventory,
  equipment,
  onToggleSword,
  onToggleShield,
  onClose,
}) {
  return (
    <div className="side-panel equipment-panel">
      <div className="side-panel-header">
        <h2>Equipaggiamento</h2>
        <button onClick={onClose}>X</button>
      </div>

      <div className="side-panel-body">
        {/* SPADA */}
        <p>
          Spade: {inventory.sword}{" "}
          {equipment.weapon === "sword" ? "(equipaggiata)" : ""}
        </p>

        <button onClick={onToggleSword}>
          {equipment.weapon === "sword"
            ? "Togli Spada"
            : "Equipaggia Spada (+10 ATT)"}
        </button>

        {/* SCUDO */}
        <p>
          Scudi: {inventory.shield}{" "}
          {equipment.shield === "shield" ? "(equipaggiato)" : ""}
        </p>

        <button onClick={onToggleShield}>
          {equipment.shield === "shield"
            ? "Togli Scudo"
            : "Equipaggia Scudo (dimezza danni, max 3)"}
        </button>
      </div>
    </div>
  );
}
