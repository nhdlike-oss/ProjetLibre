# Installation : pip install qrcode[pil]
import qrcode

adresse = "https://nhdlike-oss.github.io/ProjetLibre/"

code = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=20, border=4)
code.add_data(adresse)
code.make(fit=True)

image = code.make_image(fill_color="#0E3B20", back_color="white")
image.save("../images/qr-zeroperte.png")
print("QR créé : ../images/qr-zeroperte.png")