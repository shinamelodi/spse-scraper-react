# services/export_service.py
import pandas as pd
from io import BytesIO

class ExportService:
    @staticmethod
    def export_to_excel(data, filename='export.xlsx'):
        df = pd.DataFrame(data)
        output = BytesIO()
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            df.to_excel(writer, index=False, sheet_name='Data')
        return output.getvalue()