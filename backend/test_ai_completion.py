import requests

url = "http://localhost:8000/auto-journal/analyze-file"
payload = {
    'bank_account_code': '1-1101',
    'analysis_mode': 'all',
    'mutation_text': '[{ "transaction_date": "2026-03-01", "description": "PEMBAYARAN DARI PT ANGKASA", "debit_account_code": "1-1101", "credit_account_code": "", "amount": 500000 }]'
}
response = requests.post(url, data=payload)
print(response.json())
