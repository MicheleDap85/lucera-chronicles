import React from "react";

export function ShopDialog({
  coins,
  potionPrice,
  megapotionPrice,
  onBuyPotion,
  onBuyMegapotion,
  onClose,
}) {
  return (
    <div className="overlay">
      <div className="dialog-box">
        <h2>Bazar del Duomo</h2>

        <p>Monete disponibili: {coins}</p>

        <div className="shop-items">
          <div>
            <p>Pozione (+10 HP) — costo: {potionPrice} monete</p>
            <button onClick={onBuyPotion}>Compra Pozione</button>
          </div>

          <div>
            <p>Megapozione (HP completi) — costo: {megapotionPrice} monete</p>
            <button onClick={onBuyMegapotion}>Compra Megapozione</button>
          </div>
        </div>

        <button onClick={onClose}>Chiudi</button>
      </div>
    </div>
  );
}
