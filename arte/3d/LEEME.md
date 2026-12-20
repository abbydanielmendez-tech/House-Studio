# El mono en 3D

Todas las imágenes del mono y el video del estudio salen de estos archivos. No hay modelos descargados ni fotos de archivo: la figura, la ropa y los objetos se construyen con código y se calculan con Blender.

| Archivo | Qué hace |
| --- | --- |
| `mono.py` | El personaje: cabeza, manos, zapatos, cuerpo, materiales, luces y cámara |
| `escenas.py` | Cada escena: los cinco mundos, la multitud, el estudio, la lupa y los retratos |
| `carrete.py` | Los cuadros animados del video |
| `seguir.py` | Las 45 posiciones de la cabeza que sigue el cursor en el pie de página |
| `arma.py`, `arma_video.py` | Pasan los renders a WebP y a MP4 |
| `hacer.py` | Corre todo en orden y se salta lo que ya esté calculado |

## Cómo rehacerlas

Hace falta Python 3.13 con Blender como biblioteca:

```powershell
pip install bpy==5.3.1 pillow numpy scikit-image
```

```powershell
python arte/3d/hacer.py
```

Los renders quedan en `arte/3d/salida/`, que git ignora. Para probar un cambio en una sola escena, pasá su nombre: `python arte/3d/hacer.py lumus`.
