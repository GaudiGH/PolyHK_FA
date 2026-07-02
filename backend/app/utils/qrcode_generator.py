import io

import qrcode


def generate_qrcode(data: str) -> io.BytesIO:
   """Generate a QR code image in memory from `data` and return as BytesIO."""
   qr = qrcode.QRCode(box_size=10, border=2)
   qr.add_data(data)
   qr.make(fit=True)
   img = qr.make_image(fill_color="black", back_color="white")
   buf = io.BytesIO()
   img.save(buf, format="PNG")
   buf.seek(0)
   return buf
