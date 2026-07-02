import io
from datetime import datetime

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Asset

router = APIRouter(prefix="/reports", tags=["reports"])

STATUS_LABELS = {
   "in_stock": "In Stock",
   "in_use": "In Use",
   "under_repair": "Under Repair",
   "retired": "Retired",
}


@router.get("/excel")
def export_excel(
   category: str = Query(None, description="Filter by category"),
   status: str = Query(None, regex=r"^(in_stock|in_use|under_repair|retired)$"),
   db: Session = Depends(get_db),
):
   """Export asset list as an .xlsx file for audit purposes."""
   query = db.query(Asset).filter(Asset.is_deleted == 0).order_by(asc(Asset.category))

   if category:
       query = query.filter(Asset.category == category)
   if status:
       query = query.filter(Asset.status == status)

   assets = query.all()

   wb = Workbook()
   ws = wb.active
   ws.title = "FA Audit Report"

   # Style definitions
   header_font = Font(bold=True, color="FFFFFF", size=11)
   header_fill = PatternFill(start_color="2563EB", end_color="2563EB", fill_type="solid")
   header_alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
   thin_border = Border(
       left=Side(style="thin"),
       right=Side(style="thin"),
       top=Side(style="thin"),
       bottom=Side(style="thin"),
   )

   headers = [
       "Card No", "Name", "Category", "Status", "Location",
       "Purchase Date", "Purchase Price", "Description",
   ]
   col_widths = [16, 30, 16, 14, 20, 16, 16, 30]

   for col_idx, (header, width) in enumerate(zip(headers, col_widths), start=1):
       cell = ws.cell(row=1, column=col_idx, value=header)
       cell.font = header_font
       cell.fill = header_fill
       cell.alignment = header_alignment
       cell.border = thin_border
       ws.column_dimensions[chr(64 + col_idx)].width = width

   for row_idx, asset in enumerate(assets, start=2):
       values = [
           asset.cardno,
           asset.name,
           asset.category,
           STATUS_LABELS.get(asset.status, asset.status),
           asset.location or "",
           str(asset.purchase_date) if asset.purchase_date else "",
           float(asset.purchase_price) if asset.purchase_price else "",
           asset.description or "",
       ]
       for col_idx, val in enumerate(values, start=1):
           cell = ws.cell(row=row_idx, column=col_idx, value=val)
           cell.border = thin_border
           cell.alignment = Alignment(vertical="center")

   # Auto-filter for convenience
   ws.auto_filter.ref = f"A1:H{len(assets) + 1}"

   output = io.BytesIO()
   wb.save(output)
   output.seek(0)

   filename = f"fa_audit_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx"
   return StreamingResponse(
       output,
       media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
       headers={"Content-Disposition": f"attachment; filename={filename}"},
   )


@router.get("/print")
def print_report(
   category: str = Query(None, description="Filter by category"),
   status: str = Query(None, regex=r"^(in_stock|in_use|under_repair|retired)$"),
   db: Session = Depends(get_db),
) -> dict:
   """Return all non-deleted assets as JSON for the print-friendly page to render."""
   query = db.query(Asset).filter(Asset.is_deleted == 0).order_by(asc(Asset.category))

   if category:
       query = query.filter(Asset.category == category)
   if status:
       query = query.filter(Asset.status == status)

   assets = query.all()
   return {
       "generated_at": datetime.now().isoformat(),
       "count": len(assets),
       "items": [a.to_dict() for a in assets],
   }
