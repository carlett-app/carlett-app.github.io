// Fotos de carlett.com (copias reducidas en img/). Inicio, login y miniaturas de producto.
window.CARLETT_FOTOS={
  login:["img/hero-3.jpg","img/hero-4.jpg","img/hero-5.jpg"],
  hero:["img/hero-1.jpg","img/hero-2.jpg","img/hero-3.jpg","img/hero-4.jpg","img/hero-5.jpg"],
  // Foto exacta por referencia/color (carlett.com, img/v-CODIGO.jpg). Los B-STOCK (-O) y WEB (-W) usan la de su referencia.
  variantes:["BG001", "BG002-1", "BG002-2", "BG490P-C1", "BG490P-C2", "BG490P-C5", "BG490P-C6", "BG490S-C1", "BG490S-C2", "BG490S-C5", "BG490S-C6", "LETT201-L2", "LETT201-L3", "LETT201-L4", "LETT201-L6", "LETT430-C1", "LETT430-C2", "LETT430-C5", "LETT430-C6", "LETT430-C7", "LETT430-L2", "LETT430-L2-0", "LETT430-L3", "LETT430-L4", "LETT430-L6", "LETT430-L6-0", "LETT430-U1", "LETT430-U2", "LETT430-U2-0", "LETT430-U5", "LETT430-U5-0", "LETT430-U6", "LETT430-U6-0", "LETT430-U7", "LETT430-U7-0", "LETT430-U8", "LETT430-U8-0", "LETT470-C1", "LETT470-C2", "LETT470-C5", "LETT470-C6", "LETT470-C7", "LETT470-L2", "LETT470-L3", "LETT470-L4", "LETT470-L6", "LETT470-U2", "LETT470-U5", "LETT470-U6", "LETT490P-C1", "LETT490P-C2", "LETT490P-C5", "LETT490P-C6", "LETT490S-C1", "LETT490S-C2", "LETT490S-C5", "LETT490S-C6", "LETT710-S1", "LETT710-S2", "LETT800M-S1", "LETT800M-S2", "LETT800M-S3", "LETT800M-S4", "LETT800M-S5", "LETT800M-S6", "LETT830-S1", "LETT830-S2", "LETT830-S5", "LETT830-S6", "LETT900P-S1", "LETT900P-S2", "LETT900P-S3", "LETT900P-S4", "LETT900P-S5", "LETT900P-S6", "LETT910-S2", "LETT910-S3", "M2-800MPET-S1", "M2-800MPET-S2", "M2-800MPET-S5", "SG800PET-S1", "SG800PET-S2", "SG800PET-S5", "SG900PET-S1", "SG900PET-S2", "SG900PET-S5"],
  // [patrón sobre el CÓDIGO del artículo, foto]. Gana la primera que encaja.
  reglas:[
    [/^LETT800M/i,"comfort-move"],[/^M2-800M?PET/i,"comfort-move"],[/^LETT900P/i,"comfort-assist"],[/^M2-900PET/i,"comfort-assist"],[/^LETT800(-|P-)/i,"comfort-move"],
    [/^LETT201-L/i,"lite-style"],[/^LETT430-L/i,"lite-duo"],[/^LETT470-L/i,"lite-family"],
    [/^LETT430-C/i,"classic-duo"],[/^LETT470-C/i,"classic-family"],
    [/^LETT430-U/i,"urban-quad"],[/^LETT470-U/i,"urban-family"],
    [/^LETT830/i,"lett-go"],[/^LETT710/i,"lett-walk"],[/^LETT910/i,"lett-ride"],
    [/^LETT490S/i,"cube-s"],[/^LETT490P/i,"cube-p"]
  ],
  // respaldo por texto de la descripción (sin acentos, minúsculas)
  productos:{"comfort move":"comfort-move","comfort assist":"comfort-assist","lite style":"lite-style","lite family":"lite-family","lite duo":"lite-duo","classic duo":"classic-duo","classic family":"classic-family","urban family":"urban-family","urban quad":"urban-quad","lett go":"lett-go","lett walk":"lett-walk","lett ride":"lett-ride","cube s":"cube-s","cube p":"cube-p"}
};
