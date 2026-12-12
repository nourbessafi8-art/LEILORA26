
window.ImageToJigsaw = {
  async load(file, rows = 3, columns = 3) {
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

      return Jigsaw.createPieces(image, rows, columns);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
};
