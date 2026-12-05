// Ficha de cada producto (la página que se abre al tocar una tarjeta).
// TODO: datos de ejemplo. Reemplazar por los reales: precios, descripción, notas y `photos` (rutas en /public).
//   sizes: [{ label, price }]   · si hay una sola opción no se muestra el selector.
//   specs: [[etiqueta, valor]]  · tabla "Acerca del producto".
//   pyramid: { salida, corazon, base } solo para perfumes.
//   model3d (opcional): visor 3D. Perfume: { mode: 'box', front: '/productos/x/frente.webp', faces: { back, left, right, top, bottom }, depth: 0.7 }
//     (una foto recortada por cada cara de la caja; la que falte toma el color del borde del frente).
//     Reloj: { mode: 'watch', front: carátula, faces: { back: parte de atrás }, color: '#c9a227' }.
export const DETAILS = {
  1: {
    model3d: { mode: 'box', front: '/productos/lattafa-badee-al-oud-black-exposed.png', depth: 0.7 }, // EJEMPLO: solo usa la foto del frente; reemplazar por las fotos de cada cara
    accords: ["Árabe","Oud","Lattafa"],
    sizes: [{ label: '100 ML', price: 210000 }],
    description: ["Una fragancia árabe de la casa Lattafa, con carácter y presencia. Presentación de 100 ml."],
    specs: [["Marca","Lattafa"],["Género","Unisex"],["Tamaño","100 ml"],["Origen","Emiratos Árabes"]],
  },
  2: {
    model3d: { mode: 'box', front: '/productos/lattafa-her-confession.png', depth: 0.7 }, // EJEMPLO: solo usa la foto del frente; reemplazar por las fotos de cada cara
    accords: ["Árabe","Lattafa","Edición especial"],
    sizes: [{ label: '100 ML', price: 190000 }],
    description: ["Una edición especial de Lattafa con un frasco escultural. Presentación llamativa, ideal para regalar."],
    specs: [["Marca","Lattafa"],["Género","Femenino"],["Origen","Emiratos Árabes"]],
  },
  3: {
    model3d: { mode: 'box', front: '/productos/afnan-9pm-night-out.webp', depth: 0.7 }, // EJEMPLO: solo usa la foto del frente; reemplazar por las fotos de cada cara
    accords: ["Árabe","Extrait","Noche"],
    sizes: [{ label: '100 ML', price: 200000 }],
    description: ["Extrait de parfum de Afnan para la noche, en frasco texturizado de 100 ml."],
    specs: [["Marca","Afnan"],["Género","Masculino"],["Concentración","Extrait de parfum"],["Tamaño","100 ml"]],
  },
  4: {
    model3d: { mode: 'box', front: '/productos/rasasi-hawas-malibu.png', depth: 0.7 }, // EJEMPLO: solo usa la foto del frente; reemplazar por las fotos de cada cara
    accords: ["Árabe","Rasasi","Fresco"],
    sizes: [{ label: '100 ML', price: 185000 }],
    description: ["Hawas Malibu For Him, de Rasasi: un frasco degradado en tonos azules y verdes, de 100 ml."],
    specs: [["Marca","Rasasi"],["Género","Masculino"],["Tamaño","100 ml (3.38 FL OZ)"]],
  },
  10: {
    model3d: { mode: 'box', front: '/productos/attar-queen-of-sheba.png', depth: 0.7 }, // EJEMPLO: solo usa la foto del frente; reemplazar por las fotos de cada cara
    accords: ["Árabe","Attar","Elegante"],
    sizes: [{ label: '100 ML', price: 230000 }],
    description: ["The Queen of Sheba, de Attar Collection, en frasco negro con detalles dorados. Eau de parfum de 100 ml."],
    specs: [["Marca","Attar Collection"],["Género","Femenino"],["Concentración","Eau de parfum"],["Tamaño","100 ml"]],
  },
  11: {
    model3d: { mode: 'box', front: '/productos/perfume-casco-dorado.png', depth: 0.7 }, // EJEMPLO: solo usa la foto del frente; reemplazar por las fotos de cada cara
    accords: ["Árabe","Dorado","Edición"],
    sizes: [{ label: '100 ML', price: 220000 }],
    description: ["Perfume árabe con un frasco inconfundible: tapa en forma de casco y detalles dorados."],
    specs: [["Género","Masculino"],["Origen","Árabe"]],
  },
  5: {
    model3d: { mode: 'watch', front: '/productos/invicta-pro-diver-bicolor.webp', faces: { back: '/productos/invicta-pro-diver-dorado.webp' }, color: '#c9a227' }, // EJEMPLO: carátula y parte de atrás de prueba
    accords: ['Buceo', 'Acero', 'Dorado'],
    sizes: [{ label: 'Único', price: 650000 }],
    description: ['Reloj de estilo buceo con caja bicolor de acero y dorado, bisel azul giratorio y esfera dorada. Un diseño que se nota.'],
    specs: [['Marca', 'Invicta'], ['Género', 'Masculino'], ['Estilo', 'Buceo'], ['Brazalete', 'Acero bicolor']],
  },
  6: {
    model3d: { mode: 'watch', front: '/productos/invicta-racing-cronografo.png', faces: { back: '/productos/invicta-bolt-dorado.png' }, color: '#8a8d91' }, // EJEMPLO: carátula y parte de atrás de prueba
    accords: ['Cronógrafo', 'Deportivo', 'Silicona'],
    sizes: [{ label: 'Único', price: 560000 }],
    description: ['Cronógrafo deportivo inspirado en las carreras: caja de acero, bisel taquimétrico negro y correa de silicona perforada.'],
    specs: [['Marca', 'Invicta Racing'], ['Género', 'Masculino'], ['Estilo', 'Cronógrafo deportivo'], ['Correa', 'Silicona']],
  },
  7: {
    model3d: { mode: 'watch', front: '/productos/invicta-bolt-dorado.png', faces: { back: '/productos/invicta-pro-diver-dorado.webp' }, color: '#c9a227' }, // EJEMPLO: carátula y parte de atrás de prueba
    accords: ['Cronógrafo', 'Dorado', 'Silicona'],
    sizes: [{ label: 'Único', price: 720000 }],
    description: ['Caja dorada con cable trenzado, esfera negra con tres subesferas y correa de silicona negra con detalles dorados.'],
    specs: [['Marca', 'Invicta'], ['Género', 'Masculino'], ['Estilo', 'Cronógrafo'], ['Correa', 'Silicona con detalles dorados']],
  },
  8: {
    model3d: { mode: 'watch', front: '/productos/invicta-pro-diver-dorado.webp', faces: { back: '/productos/invicta-bolt-dorado.png' }, color: '#c9a227' }, // EJEMPLO: carátula y parte de atrás de prueba
    accords: ['Cronógrafo', 'Buceo', 'Dorado'],
    sizes: [{ label: 'Único', price: 690000 }],
    description: ['Cronógrafo de buceo con caja dorada, bisel negro y esfera gris con subesferas. Correa de silicona negra con acentos dorados.'],
    specs: [['Marca', 'Invicta'], ['Género', 'Masculino'], ['Estilo', 'Cronógrafo de buceo'], ['Correa', 'Silicona con acentos dorados']],
  },
  9: {
    model3d: { mode: 'watch', front: '/productos/technomarine-blanco-dorado.png', faces: { back: '/productos/technomarine-blanco-dorado.png' }, color: '#c9a227' }, // EJEMPLO: carátula y parte de atrás de prueba
    accords: ['Cronógrafo', 'Dorado', 'Blanco'],
    sizes: [{ label: 'Único', price: 640000 }],
    description: ['Caja dorada, esfera blanca con subesferas y correa de silicona blanca. Un reloj llamativo y luminoso.'],
    specs: [['Marca', 'TechnoMarine'], ['Género', 'Femenino'], ['Resistencia al agua', '20 ATM'], ['Correa', 'Silicona blanca']],
  },
}
