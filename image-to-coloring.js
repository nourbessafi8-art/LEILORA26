
window.ImageToColoring = {
  async convert(file, canvas) {
    if (!file || !file.type.startsWith("image/")) {
      throw new Error("Please select an image.");
    }

    const image = new Image();
    const url = URL.createObjectURL(file);

    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
        image.src = url;
      });

      const maxWidth = 1000;
      const scale = Math.min(1, maxWidth / image.width);
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

      const source = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const output = ctx.createImageData(canvas.width, canvas.height);
      const w = canvas.width;
      const h = canvas.height;

      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = (y * w + x) * 4;
          const right = (y * w + x + 1) * 4;
          const below = ((y + 1) * w + x) * 4;

          const gray = j => (
            source.data[j] * 0.299 +
            source.data[j + 1] * 0.587 +
            source.data[j + 2] * 0.114
          );

          const edge = Math.abs(gray(i) - gray(right)) +
                       Math.abs(gray(i) - gray(below));

          const value = edge > 35 ? 0 : 255;
          output.data[i] = value;
          output.data[i + 1] = value;
          output.data[i + 2] = value;
          output.data[i + 3] = 255;
        }
      }

      ctx.putImageData(output, 0, 0);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
};
