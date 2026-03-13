import requests

url = "http://localhost:8000/auto-journal/analyze-file"
payload = {
    'bank_account_code': '1-1101',
    'mutation_text': '[{ "transaction_date": "2026-03-01", "description": "TRANSFER MASUK - BPK BUDI", "amount": 500000 }]'
}
response = requests.post(url, data=payload)
print(response.json())
