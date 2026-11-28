import Phaser from "phaser";

/**
 * Para cenas desenhadas com ~640 de altura (menus). Em telas mais baixas
 * (celular na horizontal) afasta a câmera para caber tudo, sem cortar nada.
 * Devolve o tamanho "virtual" da cena, para usar no lugar de this.scale.
 */
export function fitDesignHeight(scene: Phaser.Scene, designHeight = 640) {
  const zoom = Math.min(1, scene.scale.height / designHeight);
  const width = scene.scale.width / zoom;
  const height = scene.scale.height / zoom;

  scene.cameras.main.setZoom(zoom);
  scene.cameras.main.centerOn(width / 2, height / 2);

  return { width, height };
}