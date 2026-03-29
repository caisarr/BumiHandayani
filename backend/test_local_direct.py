import asyncio
import main
from fastapi import UploadFile
import io
import traceback

async def run_test():
    with open('mutasi.csv', 'rb') as f:
        file_content = f.read()

    # Create dummy UploadFile
    class DummyFile:
         def __init__(self, content):
             self.content = content
             self.file = io.BytesIO(content)
         async def read(self):
             return self.content
         def seek(self, pos):
             self.file.seek(pos)

    dummy = DummyFile(file_content)
    dummy.filename = "mutasi.csv"
    dummy.content_type = "text/csv"

    # Call the endpoint directly
    try:
        ret = await main.analyze_mutations_file(
            bank_account_code="1-1101",
            analysis_mode="all",
            file=dummy,
            mutation_text=None
        )
        print("RETURNED:", ret)
    except Exception as e:
        print("CRASHED:", type(e), e)
        traceback.print_exc()

asyncio.run(run_test())
