import requests
import sys

try:
    with open('mutasi.csv', 'rb') as f:
        res = requests.post(
            'http://127.0.0.1:8000/auto-journal/analyze-file', 
            data={'bank_account_code': '1-1101'}, 
            files={'file': ('mutasi.csv', f, 'text/csv')}
        )
    print("STATUS:", res.status_code)
    import traceback
    if res.status_code != 200:
        print("ERROR:", res.text)
    else:
        print("Success!")
except Exception as e:
    print(f"Exception: {e}")
