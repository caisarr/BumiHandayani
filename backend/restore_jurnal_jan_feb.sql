WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-01', 'Saldo Awal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1100', 0.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 4051593.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 7632668.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 872686.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 683307.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 1000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 640792.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1200', 0.0, 0.0 FROM new_journal UNION ALL
SELECT id, '3-1100', 0.0, 14881046.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-03', 'Penambahan Modal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 200000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '3-1100', 0.0, 200000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-03', 'Launching Dapur Tegal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1400', 33270500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 33273000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-04', 'Instalasi Alat Produksi Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1300', 19749410.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19751910.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-04', 'Reimburse Talangan Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8390155.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8390155.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-05', 'Pembayaran Cicilan 3 Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 34575000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 19500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 34594500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-05', 'Pembayaran Angsuran Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 5350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-05', 'Pembayaran Kos Akuntan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2600', 700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 702500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-05', 'Pembayaran Cicilan Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 21441100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 21441100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-05', 'Bayar Mobil leway alya', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 5300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembelian Minyak 50 Dus', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembelian Bubuk Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 4874997.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4877497.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembelian Stiker', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 2688500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2691000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Reimburse Produksi Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 15790310.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15792810.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembayaran Ayam', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6439050.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6441550.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembayaran Air', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1610', 290000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 292500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembayaran Listrik', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1600', 806355.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 3500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 809855.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Penambahan Modal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 70000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '3-1100', 0.0, 70000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembayaran Software', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1800', 5114605.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5117105.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Penarikan Petty Cash', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1200', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-06', 'Pembelian Lem', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1300', 11000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1200', 0.0, 11000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Belanja Plastik Klip Dll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 349400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 349400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Tepung Panir', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 650000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 650000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Kecap bango dan Pemantik', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 792500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 795000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Lap Microfiber', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 282500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 282500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Penambahan Modal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 30000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '3-1100', 0.0, 30000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Dp Pembelian Ikan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '2-1100', 0.0, 7500000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Susu Bubuk', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 65000046.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 65002546.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Susu Cimory', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 24300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 24302500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pemindahan Uang dari jepara ke semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 4000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 4000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Rinso dan Kanebo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 65500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 65500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembelian Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2602500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 508000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 510500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Pembayaran Pak Risdianto', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Isi Angin Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2200', 10000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1200', 0.0, 10000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Air Radiator Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 65000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1200', 0.0, 65000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-07', 'Belanja Kekurangan Dapur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 33000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '6-2100', 2000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1200', 0.0, 35000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pelunasan Ikan Dori', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '2-1100', 7500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Invoice 7 Jan - Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 12623200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 12623200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Invoice 7 Jan - Grenggeng (Part 2)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 2230500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 2230500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pindah Dana Kebumen ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 15000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 15000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembelian Kacang Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3375000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3377500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7532500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7535000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Invoice 7 Jan - Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 20520750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 20520750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 21000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 21000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran 26 Dus Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3107000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3109500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Bensin Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2052000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2054500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembelian Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9674000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9676500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 416000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 418500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Invoice 7 Jan - Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 16651250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 16651250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pindah Dana Grobogan ke Semarang (Part 2)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 17000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 17000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Talangan Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5204000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5204000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9149400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9151900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1596600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1599100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Invoice 7 Jan - Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 21883300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 21883300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Invoice 7 Jan - Karanggondang (Part 2)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 2219000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 2219000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 24000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 24000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembelian Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12028000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12028000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Talangan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1839700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1842200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembelian Snack Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1649700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1652200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembelian Snack Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 672500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 675000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pendapatan Sewa Mobil Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Invoice 7 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 1603000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 1603000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-08', 'Pembayaran Invoice Bahan Baku 7 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 22353250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 22353250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2509500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2512000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1963500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1966000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Susu (Part 2)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Invoice 7 Jan - Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 32054000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 32054000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Invoice 7 Jan - Bondo (Part 2)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 6406498.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 6406498.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 38500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Invoice 7 Jan - Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 12538000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 12538000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 12400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 12400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Keripik Tempe', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3946000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3948500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 310000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 312500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Talangan Demak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9131650.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9134150.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Talangan Ngaringan Des', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2782500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2785000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 889000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 891500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Refund Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 262600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 262600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Gula', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1225000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1227500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Kecap Lele', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3050000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3052500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Bandeng Presto', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18184000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18186500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Pisang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5415000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5417500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Invoice 8 Jan - Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 23959500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 23959500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 24000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 24000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7091000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7093500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Lap Microfiber', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1061681.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1062681.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Hand Glove', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Plastik', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran sisa Invoice', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Invoice 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 17588500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 17588500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Invoice Operasional 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 174000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 174000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pindah Dana dari Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 25000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 25000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pindah Dana dari Demak Ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 18000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 18000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembelian Hp', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-2109', 1200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Penambahan Modal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 81000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '3-1100', 0.0, 81000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Invoice Tanggal 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 34424500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 34424500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Invoice 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 10458500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 10458500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaan Invoice 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Sewa Mobil Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1373500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 1373500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Invoice 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 21971500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 21971500.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 3119000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 3119000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-09', 'Pembayaran Invoice 9 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 21643500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 21643500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Bensin Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Dana Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6352000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6358500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Bensin Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 58000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 60500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pindah Dana dari Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 48000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 48000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Refund Pembelian', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 481000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 481000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Invoice 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 38514500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 38514500.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 177500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 177500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pindah dana Jepara Ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 39200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 39200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pindah dana dari Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 34400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 34400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Invoice 9 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 24856000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 24856000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19650000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19652500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembuatan Barcode Pertamina', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 225000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 227500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19571000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19573500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian Pisang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3307500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3310000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian Shrink Machine', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 17800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17802500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4630000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4632500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1434000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1436500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 3927000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3929500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian Air Galon Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 734400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 736900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian susu sapi segar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 8089200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8091700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian Ice Gel', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 3408000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3409000.0 FROM new_journal UNION ALL
SELECT id, '5-1200', 1683000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1684000.0 FROM new_journal UNION ALL
SELECT id, '5-1200', 3362000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3363000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembelian Ayam Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3375000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3375000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1451000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1453500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Talangan Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1280000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1280000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-10', 'Pembayaran Invoice 9 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 21054000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 21054000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 36137000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 36139500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pindah Dana dari Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 21300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 21300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Payung', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 139000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 139000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Jas Hujan dan Sikat Kawat', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 270000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 270000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Plastik dll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1225000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1225000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Kanebo Kecil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran Bensin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal UNION ALL
SELECT id, '6-1900', 150000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 152500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Bensin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal UNION ALL
SELECT id, '6-1900', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal UNION ALL
SELECT id, '6-1900', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Penarikan Petty Cash', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1200', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pindah Dana dari Kebumen ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 11000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 11000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8358500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8361000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6243000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6243000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 5133000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5133000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 195000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 197500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran Talangan Desember', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17325500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17328000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran Bumbu tgl 7 (Tri Gunawan)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8968800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8968800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Transfer Selsie Anggela Putri (Reimburse)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 228500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 231000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Transfer M Fajar Aditya (Reimburse)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 841000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 843500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Transfer Sungkar Suryo Saputro (Bensin)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Iuran RT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1200', 1200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran Dana Talangan Sawi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 150000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 152500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran Snack Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 275000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 275000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembayaran Bandeng Presto', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10080000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10082500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-11', 'Pembelian Pangsit', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Kacang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Tepung', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Minyak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9602500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Tepung Panir', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1560000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Thinwall', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1094400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1094400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6550000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6552500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 150000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 152500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Pak Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Tgl 9 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 16544000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 16544000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice 8 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 13898500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 13898500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pindah Dana dari Grobogan Ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 55300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 55300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Talangan Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6339100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6339100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 28305000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 28307500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1328000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1328000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 11360500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11363000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Roti Tawar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Cicilan Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 4143735.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4143985.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Teknisi Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 6500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Refund Suplier', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 619400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 619400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Tgl 11 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 21217500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 21217500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Tgl 11', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 17792000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 17792000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 420000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 422500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Dana Talangan PuloKulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4890000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4892500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Reimburse Dana Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 311000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 313500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian tempe dan tahu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15447300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15449800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Barang Operasional', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3950000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3952500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Dana Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3748000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3750500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Dana Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2381500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2384000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 30374500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 30377000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Dana Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 153000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 155500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Monthly Card Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 10000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Tgl 8 Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 43006250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 43006250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Bondo 11 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 28476500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 28476500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Tgl 11 Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 8534500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 8534500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Senenan Tgl 7', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 2628500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 2628500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Senenan 11 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 3517500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 3517500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran INV Senenan Tgl 7', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 36255871.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 36255871.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice Tgl 11 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 27496450.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 27496450.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Invoice 11 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 22044000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 22044000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'Pembayaran Inv Karanggondang 11 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 2305000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 2305000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-12', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-11', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 11452350.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 11452350.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 2418000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 2418000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pindah Dana dari Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 174300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 174300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembelian', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6550000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6552500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7802500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 775000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 777500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Tepung', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 420000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 422500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3275000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3277500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 371000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 373500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Pak Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Invoice Karanganyar 11 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 19424500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 19424500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Invoice Operasional Tgl 11 Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 4401000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 4401000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 23800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 23800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Sewa Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 5800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5802500.0 FROM new_journal UNION ALL
SELECT id, '6-1700', 5800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5802500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Talangan Grobogan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 28262000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 28264500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Sewa Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 5200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5202500.0 FROM new_journal UNION ALL
SELECT id, '6-1700', 5800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5802500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Sewa Mobil Desember Grobogan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 8400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14475000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14477500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Dana Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 957000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 959500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaan Talangan Demak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 378000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 380500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Dana Talangan Demak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9354900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9357400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Talangan Demak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10610300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10612800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Dana Talangan Demak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5760000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5762500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Dana Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 160000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 162500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembelian Lele', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6752500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Buah Naga', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2363000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2365500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 383000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 385500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 279500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 282000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembelian Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12419000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12421500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Dana Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3097000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3099500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Dana Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1470000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1472500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Invoice Pulokulon 12 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 24110500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 24110500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Invoice 12 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 2616800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 2616800.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 19151000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 19151000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Invoice 12 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 21032000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 21032000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-13', 'Pembayaran Invoice 12 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 24930000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 24930000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Plastik', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 365000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 365000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1310000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1312500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 13100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5752500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Kompor dan Regulator', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 576900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 576900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 365000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 367500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Dana Talangan Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5721800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5721800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Selang Gas', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 119000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 119000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 42800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 42800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Invoice 11 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 14516600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 14516600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Invoice 12 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 18779500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 18779500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Invoice 13 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 20454000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 20454000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pindah Dana Grobogan Ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 116900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 116900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Invoice 13 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 14677000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 14677000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Gas', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Talangan Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2115000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2117500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Invoice 13 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 14290500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 14290500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 25000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 25000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4420000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4422500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 761500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 764000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 756000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 758500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1620500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1623000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 592000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 594500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2070000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2072500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 575000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 577500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11655000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11657500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4695000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4695000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8643500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8646000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 66000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 66000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1921000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1921000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2744000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2744000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1646000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1648500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Talangan Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4514000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4514000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6080000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6082500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 247500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 247500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 38190000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 38196500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8892500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8892500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 26883000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 26889500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembayaran Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15120000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15122500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 28300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 28306500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'Pembelian Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7620000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7622500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-14', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-12', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 1262500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 1262500.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 10956750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 10956750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pemindahan Dana dari Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 14700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 14700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice Tanggal 15 Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 19400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 19400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 14 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 16500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 16500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Refund Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 3450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 3450000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 14200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 14200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 14 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 19873500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 19873500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayararn Invoice 15 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 19059500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 19059500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembelian Keripik Tempe', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1582500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1582500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7991000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7993500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 13 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 22095900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 22095900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 12 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 2850000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 2850000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice Operasional 13 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 75000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 75000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pindah Dana dari Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 25000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 25000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5975000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5977500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Telur Asin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1354600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1357100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 15 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 25672500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 25672500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 14 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 19375000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 19375000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 11 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 12508800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 12508800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 14 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 15052000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 15052000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 12 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 11575000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 11575000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 13 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 10688750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 10688750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran Invoice 15 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 22023000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 22023000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Pembayaran invoice karanggondang tgl 14', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 4579000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 4579000.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 22066900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 22066900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-15', 'Refund Supplier', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 609500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 609500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-16', 'Pembayaran invoice bondo tgl 13', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 26160250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 26160250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-16', 'Pembayaran invoice bondo tgl 14', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 46651500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 46651500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-16', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-13', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 400500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 400500.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 12695400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 12695400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 38900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pindah Dana Kebumen ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 13500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 13500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Minyak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Bensin Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 26200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 26202500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2602500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Pisang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3300750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3303250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Edit Labelling Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 50000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 52500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 122300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 122300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 80900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 80900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Gas', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3950000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3952500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4505500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4505500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4259000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4261500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6960000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6962500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 867600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 870100.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 6703700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6706200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Masker', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1480000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1482500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Sabun Cuci Piring', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1802500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1188000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1190500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Roti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13972200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13974700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Ayam', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 155143610.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 155146110.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 40622730.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 40625230.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 202500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Talangan Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8698200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8700700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembelian Xanthang Gum', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 78000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 79000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1257000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1259500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 3437500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3440000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Pembayaran Invoice 14 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 13688750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 13688750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'Refund supplier', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 197000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 197000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-14', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 250498.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 250498.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 7875500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 7875500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-17', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-15', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 1535500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 1535500.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 9345500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 9345500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15809000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15809000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Tepung', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2130000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2132500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Apron', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 357000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 359500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian ATK', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 357500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 360000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4862000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4864500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 440000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 440000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 4128000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4128000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Plastik, Cup Palstik Dll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 561300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 561300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1204000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1204000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembayaran Driver Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Daging', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5340000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5342500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembayaran invoice senenan tgl 12', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 27567500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 27567500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembayaran invoice senenan tgl 13', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 14566500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 14566500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembayaran invoice senenan tgl 15', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 3443500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 3443500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembayaran invoice senenan tgl 14', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 37956900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 37956900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembayaran invoice senenan tgl 13', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 213500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 213500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Operasional driver pak sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Operasional driver pak wawan + mas ang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian roti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 207000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 209500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Roti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4275000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4277500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 228000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 230500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 83800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 83800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Fee teknisi instalasi (pabrik susu)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 202500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11652500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11655000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Pisang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6602500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-18', 'Pembelian Lele', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12502500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 5450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5452500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11203500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11206000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian Tepung dan Gula Pasir', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4825000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4827500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian Gula Jawa', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 435000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 437500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 262500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 262500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian Yakult', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5344800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5344800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Operasional driver pak sungkar & mas ang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Operasional driver pak wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 360000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 362500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Operasional driver pak aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 308000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 310500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1540000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1542500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian minyak goreng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 420000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 422500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12689000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12691500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pindah Dana dari Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 66800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 66800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 26310000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 26312500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Reimburse dana talangan senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1782000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1782000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembelian snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 275000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 277500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1180000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1180000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Cicilan karoseri (ke mas imbang)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 33000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 33002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Reimburse dana talangan pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2377000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2379500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Refund Supplier', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 357000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 357000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Refund Suplier', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 241000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 241000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 14 Januari Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 293500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 293500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 18 Januari Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 5393500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 5393500.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 18686500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 18686500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 14 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 493500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 493500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 18 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 29320500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 29320500.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 9518498.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 9518498.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 64300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 64300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 12 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 19840000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 19840000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 13 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 14480500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 14480500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 14 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 11186500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 11186500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 15 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 21340000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 21340000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 19 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 27630000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 27630000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 27700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 27700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice 18 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 4415498.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 4415498.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 29108500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 29108500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'Pembayaran Invoice Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 17394000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 17394000.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 21270000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 21270000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-18', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 2170500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 2170500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-19', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-11', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 11457250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 11457250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13490000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13492500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian kacang tanah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2520000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2522500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian gula jawa', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian susu dan kacang koro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5000500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5003000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian beef slice', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10120000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10122500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian minyak goreng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 20900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 20902500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Reimburse belanja sppg karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5428000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5430500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian pisang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4950400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4952900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Reimburse belanja sppg bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1452500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1455000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian jamur tiram', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 115000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 117500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian tepung terigu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 436000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 436000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 366000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 368500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Pak Sungkar dan Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian Selada', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 208000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 210500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7470550.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7470550.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Kos Akuntan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2600', 750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 752500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 24340000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 24342500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 33600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 33600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 38600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1191000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1193500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2711000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2713500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10423500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10426000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 734000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 736500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Sewa Mobil Jepara', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 5200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5202500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian Gas', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11902500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Invoice 19 Januari Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 22501000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 22501000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 22500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 22500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Invoice 19 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 24331500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 24331500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 201500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 204000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-20', 'Pembayaran Invoice 19 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 21899000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 21899000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 18 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24195500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24195500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 19 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1055500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 1055500.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 24043250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24043250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 19 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 17960000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 17960000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 67200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 67200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 21 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 1000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 20 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24065600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24065600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 25100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 25100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 24400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 24400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 18 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 13897000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 13897000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 19 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 18887500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 18887500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 32800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 32800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 20 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 19016000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 19016000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 20 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 21387500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 21387500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 40400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 40400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 20 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 18946750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 18946750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 40800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 40800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 18 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 19772160.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 19772160.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 2095000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 2095000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Invoice 19 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 15663500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 15663500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pindah Dana Kebumen ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 37500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 37500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Pisang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4924800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4927300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Telur Puyuh', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5529600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5532100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 737000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 739500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Tepung Terigu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1491000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1493500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Kacang Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1487500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1490000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1965000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1967500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Pak Sungkar dan Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 369000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 371500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 982500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 985000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 249500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 252000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9959500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9962000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Angsuran Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 13325000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13325000.0 FROM new_journal UNION ALL
SELECT id, '6-2700', 13325000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13325000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 449500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 452000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1680300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1682800.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2116000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2118500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Bolu Kukus', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 990000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 992500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7997500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9780000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9782500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 170000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 172500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1126500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1129000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 864000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 866500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 736000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 738500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Tahu dan Tempe', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 37906340.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 37908840.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Bakso', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3517500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3520000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 23849000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 23851500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 810000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 812500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19043000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19045500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9630500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9633000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 605000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 607500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2966000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2968500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-19', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 4533500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 4533500.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 13920500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 13920500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-21', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-20', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 318500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 318500.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 15707000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 15707000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 80000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 82500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian Kacang Koro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1840000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1842500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian jagung pipil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 340000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 342500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian daging', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5202500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian Gas Pabrik Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 220000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 220000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian plastik klip', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 275300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 275300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 24368000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 24370500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian tepung bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 197000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 199500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian Clem Pabrik Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 35000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 35000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembelian Solasi Wrapping Pabrik Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 23000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 23000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Talangan Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 679250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 681750.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 6725000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6727500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2802500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 894000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 896500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 480000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 482500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Pak Sungkar dan Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 365000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 367500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 249500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 252000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Invoice 20 Januari Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 93500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 93500.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 21422735.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 21422735.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 21500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 21500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4715000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4717500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15656000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15658500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11090350.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11090350.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Kos dan Listrik Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2600', 900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 902500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 205000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 207500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Telur Puyuh Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7450200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7452700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7680000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7682500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 36700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 36700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1068500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1071000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 837000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 839500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Invoice 20 Januari Sedadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 15260500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 15260500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Invoice 21 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 21469000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 21469000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Invoice 21 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 16390800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 16390800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'Pembayaran Invoice 22 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 22802000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 22802000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'PEMBAYARAN INVOICE SPPG GRENGGENG
 TANGGAL 2026-01-08', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 199500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 199500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-22', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-21', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 12135500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 12135500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 21 Januari Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 33427884.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 33427884.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 33400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 33400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 16400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 16400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Refund Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 2478715.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 2478715.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Transaksi Penipuan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3100', 5520000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5522500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 5520000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5522500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembelian Daging', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 375000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 377500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17817500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17817500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 477000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 477000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Transaksi Penipuan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3100', 2000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2002500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 5000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Jagung', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2329000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2331500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2617000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2619500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Transaksi Penipuan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3100', 7500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7502500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 4000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4002500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 3500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3502500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 11000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Kacang Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Transaksi Penipuan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3100', 13000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13002500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 15000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15002500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 20000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 20002500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 30000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 30002500.0 FROM new_journal UNION ALL
SELECT id, '6-3100', 10000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 10000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 10000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Transaksi Penipuan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3100', 10000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 21 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 1300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice Tanggal 22 Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24183600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24183600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 21 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24270000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24270000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 21 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 190500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 190500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 22 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 232500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 232500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 20 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 25323500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 25323500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 21 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24903000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 24903000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 22 Januari Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 44008500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 44008500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 22 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 19413500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 19413500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pendapatan Sewa Mobil Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 5630000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 5630000.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 5850000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 5850000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 20 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 18008000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 18008000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 21 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 17801750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 17801750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-23', 'Pembayaran Invoice 22 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 23337200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 23337200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Lele', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 28499000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 28499000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Plastik dan Tali Rafia', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1925000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1927500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 50000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 52500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembelian Cup Sambal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 306800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 306800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembelian Thinwall', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2228500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2231000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembelian Wearpack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2970000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2970000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 144400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 144400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembelian Gas', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4392000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4394500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 22 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 158500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 158500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 23 Januari Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 22 Januari Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 41350500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 41350500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 53700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 53700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 23 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 22795000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 22795000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 23 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 32630850.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 32630850.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pendapatan Sewa Mobil Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 5060000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 5060000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 22 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 18605100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 18605100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 23 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 21837500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 21837500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 23 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 19226000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 19226000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'Pembayaran Invoice 25 Januari Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 23090000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 23090000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-22', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 413500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 413500.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 17242750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 17242750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-24', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-23', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 20722000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 20722000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Cup Sambal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 952800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 952800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Tepung Panir', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 786000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 786000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Dp Animasi Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Perlengkapan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 105000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 105000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Reimburse Tepung Panir', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 45000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 47500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 160000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 162500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 250500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 253000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 562500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 26310000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 26312500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Pak Sungkar dan Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8918000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8920500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 3038000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3040500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 48755000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 48757500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Tahu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 20350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 20352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 70900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 70900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 55300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 55300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Buah Grobogan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13384500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13387000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14982400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14982400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Ayam', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 111705420.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 111707920.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembelian Operasional', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4276500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4279000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pindah Dana Kebumen ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 30000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 30000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 28400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 28400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 30000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 30000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 20300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 20300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8530000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8532500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Penambahan Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 271000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 273500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pelunasan Animasi Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 102500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8161500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8164000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1381000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1383500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 4340000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4342500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-25', 'Pembayaran Invoice 21 Januari Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 15792000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 15792000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Invoice 25 Januari Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 17902500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 17902500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Invoice 25 Januari Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 29570000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 29570000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pindah Dana Kebumen ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 15800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 15800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembelian Minyak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembelian LPG Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 220000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 220000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembelian Tepung Terigu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4260000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4262500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembelian Daging', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4752500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Telur Puyuh', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6960000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6962500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Video Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 150000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 152500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Perlengkapan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 35000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 35000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18212500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18215000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19181000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19183500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembelian Susu UHT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6510000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6512500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Talangan Pulokulonn', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 936000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 938500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 411000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 413500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Talangan Grobogan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14457000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14459500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembelian Kentang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7371000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7371000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 223000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 225500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Ongkir Pabrik Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 22000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 24500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Alat Pengaduk Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 3250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3252500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Roti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7653600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7656100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Kentang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1131900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1134400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 186000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 188500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Sterofoam Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 1595000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1597500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Roti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 504000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 506500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembelian Sunlight', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 171000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 173500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 341960.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 344460.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Pembayaran Kulit Lumpia', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 520000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 522500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Refund Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 2502000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 2502000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'Inv Sedadi 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1406', 12937000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 12937000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-14', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-26', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-25', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 14398000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 14398000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 47500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 47500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembelian Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 954400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 956900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Toko Setia', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 429500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 432000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8312500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8315000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembelian Minyak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3492000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3494500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Semangka', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1464000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1464000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pindah Dana Tegal ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 172371000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 172371000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 358000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 360500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 602500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Tahu dan Tempe', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 27978370.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 27980870.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4466000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4466000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Stiker Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 2688500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2691000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Reimburse Produksi Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Talangan Kedungbanteng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2473000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2475500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Talangan Kebumen', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3891500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3894000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 336000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 338500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2019000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2021500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Label Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 29970000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 29972500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Daging', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10590000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10592500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6171000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6173500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembelian Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7611000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7611000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembelian Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13062750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13065250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Ayam Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1680000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1682500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18294000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18296500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15219500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15222000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Plastik Wrap Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 657600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 660100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Sterofoam', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1595000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1597500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5512500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5515000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Operasional Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 24500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 24500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembelian LPG Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 210000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 212500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 180000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 182500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pemindahan Dan Penyesuaian Akun', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 121106853.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1200', 0.0, 121106853.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'JURNAL PENYESUAIAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 424749.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 424749.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Refund Pembelian', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 590000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 590000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Senenan 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 22895900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 22895900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Operasional Senenan 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 6808500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 6808500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Operasional Karanggondang 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1655000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 1655000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Karanggondang 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24095500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24095500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Sedadi 21 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 13101500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 13101500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Sedadi 22 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 13431500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 13431500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Sedadi 23 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 21000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 21000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Inv Sedadi 27 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1406', 19402000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 19402000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'Pembayaran Invoice Karanganyar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 22505750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 22505750.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 4548000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 4548000.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 25021500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 25021500.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 19818250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 19818250.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 33013000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 33013000.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 9999500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 9999500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'PEMBAYARAN INVOICE SPPG KEDUNGBANTENG TANGGAL 2026-01-25', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 12221950.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 12221950.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 8293000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 8293000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-27', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-26', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 2450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 2450000.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 12612250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 12612250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14082500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14085000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian Toko Setia', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1330000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1330000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6927000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6929500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 618300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 620800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Reimburse Uang Bensin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 302500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6033000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6033000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8812000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8814500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Pak Sungkar dan Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 402500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 223000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 225500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pindah Dana dari Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 86000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 86000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian Tosa Pabrik Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 14500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 58000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 58000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 480000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 482500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1022500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1025000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1346000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1348500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 210000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 212500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 288500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 291000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian Jeruk', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Telur Ayam', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 66859000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 66861500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19602000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19604500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13220700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13223200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Bumbu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10771000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10771000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 210000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 212500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Manggis Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3240000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3242500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Kedungbanteng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7739000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7741500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 418000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 420500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Galantin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6302500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian Tepung', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3555000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3557500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pindah Dana Demak ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 30000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 30000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 45100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 45100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pindah Dana Kebumen ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 30100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 30100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Jeruk Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2507000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2509500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Demak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6895800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6898300.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 11317000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11319500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 11528000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11530500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 5301100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5303600.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 4245000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4247500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 228000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 230500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian Freezer Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-2104', 6700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6702500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Grobogan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16437000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16439500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6902500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembelian Sterofoam Pabrik Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 1895000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1897500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Inv Senenan 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1402', 40564300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 40564300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Invoice Ngaringan 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 20132000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 20132000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Invoice Sedadi 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 18366000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 18366000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pendapatan Sewa Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 11260000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 11260000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Invoice Pulokulon 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 12120500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 12120500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Invoice Ngaringan 27 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 17518000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 17518000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Inv Sedadi 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1406', 16343000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 16343000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Pembayaran Invoice Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1104', 3174000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 3174000.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 9000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 9000000.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 17910500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 17910500.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 16529000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 16529000.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 17825800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 17825800.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 15983640.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 15983640.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'Invoice 29 dan 30', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1404', 42570700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 42570700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-28', 'PEMBAYARAN INVOICE SPPG KEDUNGBANTENG TANGGAL 2026-01-26', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 8975000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 8975000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Kacang Telur dan Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4998000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5000500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembelian Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7532500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7535000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Minyak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9602500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembelian Toko Setia', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1611200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1611200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembelian', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 780000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 782500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Keju Slice', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1834000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1836500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Bensin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 302500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Toko Setiadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 360000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 360000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Pak Wawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 359000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 361500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 50000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 52500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Pak Sungkar', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Reimburse Belanja Operasional', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 96000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 98500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Reimburse Produk Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran E-Toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 223000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 225500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 140200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 140200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 70500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 70500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8812000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8814500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7540000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7540000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15842500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15845000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Ayam Talangan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3294000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3294000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Mobil Grandmax', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 1200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1202500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3051000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3053500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembelian Ayam', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 83979575.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 83982075.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Talangan Kedungbanteng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1997500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16552500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16552500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3452500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8709000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8709000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Buah 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 22522000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 22524500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Buah 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 23944000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 23946500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Talangan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12288500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12291000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Semangka', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2225000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2227500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2975000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2977500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Jeruk', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2160000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2162500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Pak Aris', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 502500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Bondo 27 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 25497500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 25497500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Bondo 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 26314500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 26314500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Operasional Bondo 25 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 9673498.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 9673498.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Bondo 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 28810500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 28810500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Operasional Karanggondang 27 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 575400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 575400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Karanggondang 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24251500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24251500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Operasional Karanggondang 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1030000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 1030000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Karanggondang 27 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24161500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24161500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Invoice Bondo 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1403', 37706500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 37706500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Invoice Operasional Bondo 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1403', 108500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 108500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Inv Operasional Senenan 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1402', 1612500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 1612500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Inv Senenan 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1402', 38653200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 38653200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Pulokulon 27 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 29505940.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 29505940.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Ngaringan 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 18743140.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 18743140.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Pembayaran Invoice Pulokulon 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 19358500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 19358500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Inv Sedadi 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1406', 14881000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 14881000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'Sewa Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 10936000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 10936000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'PEMBAYARAN INVOICE SPPG TALANG TANGGAL 2026-01-27', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 4620000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2300', 0.0, 4620000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'PEMBAYARAN INVOICE SPPG KEDUNGBANTENG TANGGAL 2026-01-27', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 11541000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 11541000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'PEMBAYARAN INVOICE SPPG GRENGGENG
 TANGGAL 2026-01-08', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-29', 'PEMBAYARAN INVOICE SPPG TALANG TANGGAL 2026-01-27', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 10661250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2300', 0.0, 10661250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 69500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 69500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pindah Dana Grobogan ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 38200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Talangan Grenggeng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17955600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17955600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Talangan Karanggondang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7113000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7115500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Talangan Pulokulon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2969500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2972000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Keripik Tempe', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3064500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3064500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Talangan Ngaringan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11824500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11827000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Buah Grobogan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6985000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6987500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Gas', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 20800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 20802500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11609000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11611500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembelian Bakso', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 234500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 237000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Sewa Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 15000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15002500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Pisang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8714250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8716750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Susu UHT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3450000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pindah Dana Tegal Ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 109200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 109200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Sewa Blindvan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 602500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Maintenance Software', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1800', 754605.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 757105.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Talangan Tegal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3399000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3401500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Talangan Bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8246700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8249200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Operasional Senenan 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 373500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 373500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Senenan 27 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 15975400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 15975400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Senenan 26 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 22713750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 22713750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Karanggondang 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1422000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 1422000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pendapatan Sewa Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 2760000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 2760000.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 2502000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 2502000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Karanggondang 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 24149250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 24149250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Refund Pembelian Buah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 442000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 442000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pendapatan Sewa Mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 9193500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 9193500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Bondo 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 22397500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 22397500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Operasional Bondo 28 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 233500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 233500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Operasional Kaanggondang 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 1000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 1000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Karanggondang 30 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 23459000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 23459000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Pembayaran Invoice Karanggondang 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 23459500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 23459500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'Inv Sedadi 30 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1406', 17840000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 17840000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-27', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 18241000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 18241000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'PEMBAYARAN INVOICE SPPG TALANG TANGGAL 2026-01-28', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2300', 0.0, 450000.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 10929150.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2300', 0.0, 10929150.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'PEMBAYARAN INVOICE SPPG KEDUNGBANTENG TANGGAL 2026-01-28', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 7844500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 7844500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-30', 'PEMBAYARAN INVOICE SPPG GRENGGENG
 TANGGAL 2026-01-08', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Susu UHT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1150000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1150000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Talangan Kedungbanteng', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 254000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 256500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1942000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1944500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Tempe dan Tahu 27-29 Jan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18282720.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18285220.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Buah 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 53622000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 53624500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Talangan Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4264000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4266500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Minyak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9752500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pindah Dana Jepara ke Semarang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 32000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 32000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19950000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19952500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Beban Admin dan pajak Bank', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 12500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '9-1400', 4790.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17290.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pendapatan Bungan Bank', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 23950.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 23950.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Invoice Pulokulon 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 33744360.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 33744360.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Invoice Pulokulon 30 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 19965000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 19965000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Invoice Ngaringan 29 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 18048000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 18048000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Pembayaran Invoice Ngaringan 30 Januari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 25592000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 25592000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Beban Gaji Pegawai Koperasi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 88279992.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 88279992.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Beban Gaji PIC Dapur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 96000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 96000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG KEDUNGBANTENG TANGGAL 2026-01-29', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 11178250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 11178250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG KEDUNGBANTENG TANGGAL 2026-01-30', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 14134600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 14134600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG GRENGGENG
 TANGGAL 2026-01-08', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-28', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 60000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 60000.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 11960500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 11960500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PENDAPATAN MUTASI: BUNGA 13923', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 1435013.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 1435013.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-29', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 17553250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 17553250.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 260000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 260000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-30', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 16602750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 16602750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG PANGKAH TANGGAL 2026-01-19', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 4531500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 4531500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG GRENGGENG
 TANGGAL 2026-01-08', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG TALANG TANGGAL 2026-01-29', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 10489500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2300', 0.0, 10489500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'PEMBAYARAN INVOICE SPPG TALANG TANGGAL 2026-01-30', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 10904000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2300', 0.0, 10904000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Penyesuaian', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 37815000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1403', 0.0, 37815000.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 80830000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1402', 0.0, 80830000.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 42570700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1404', 0.0, 42570700.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 81403000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1406', 0.0, 81403000.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 8927000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1410', 0.0, 8927000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Reimburse dana talangan GIWANTORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7560000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2196000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2196000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Talangan Karanggonda', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4800000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 8012500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8012500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Talangan Grobogan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 53958400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 53958400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-01-31', 'Sewa Mobil Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 3600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 3600000.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 4222500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 4222500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Payment cup plastik MCM InhouseTrf KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1352500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1352500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Payment keju dan sar MCM InhouseTrf KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1512500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1512500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pemindahan dana DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 48200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 48200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pemindahan dana DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 97300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 97300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Payment to NIKA PRASETYA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Payment to JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 355000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 355000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pemindahan dana dari KOPERASI KONSUMEN BHAKTI SENTOSA MA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 50000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pemindahan dana dari KOPERASI KONSUMEN BERSATU MAKMUR SE', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 23000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 23000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Uang bensin RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Uang bensin SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 450000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Uang bensin IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1100', 250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Payment Sumurboto to NUR ARIFIYAH NINGRUM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 73500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 73500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Reimburse belanja NUR ARIFIYAH NINGRUM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 25000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 25000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 121000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 121000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'UBP Payment', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 3500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3500.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 1476517.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1476517.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'UBP Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'UBP Payment', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 126500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 126500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pembelian Cabe dan T MFAJAR ADITYA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4360000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4360000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Dana masuk dari HUSNA ALAM SYAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 1333336.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 1333336.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pembayaran e-Toll SELSIE ANGGELA PUTRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 221000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 221000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pembayaran Bumbu MCM InhouseTrf KE TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4354000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4354000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pembayaran Sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10272000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10272000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pembayaran Telur Nga', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 560000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Pembelian Telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9546000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9546000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Reimburse Bensin Tos', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Payment from FITRIA NITA WITANTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 560000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Galon Senenan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 336000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 336000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-01', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Tepung segitiga biru', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2130000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2130000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19650000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19650000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5080000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5080000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Sunlight', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 854900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 854900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Minyak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9750000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Payment apron', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 342380.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 342380.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Uang bensin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Payment plastik toko', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 747000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 747000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Lpg Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 210000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 210000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Reimburse Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 482000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 482000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Pembayaran Toko Seti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 388000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 388000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Uang Jalan dan Bensi (SUNGKAR SURYO SAPUTRO)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Uang jalan dan Bensi (IKHWAN ANGGORO)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Uang Jalan dan Bensi (RISDIANTO)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Uang Jalan dan Uang (JUMAWAN)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Pembelian Toko Setia', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1461096.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1461096.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Gojek Mas Anggoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 68000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 68000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bayar Susu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 11220000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11220000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Pembayaran Roti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13066200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13066200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Talangan Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14758000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14758000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Reimburse isi e-toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 223000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 223000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Payment snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4955000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4955000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Payment sayur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Transfer DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 100000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 100000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Ayam potong sppg tal', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5069000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5069000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3197000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3197000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bensin dan BM 2 oran', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'tomat dan cabe merah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 325000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 325000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-02', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'MCM InhouseTrf KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2296500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2296500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'beras', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9825000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9825000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Talangan talang MCM InhouseTrf KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2055500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2055500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Talangan senenan KE MUHAMMAD PUTRA ANDIKA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 680000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 680000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembelian Bumbu KE TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 20902500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 20902500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembayaran KE SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Reimburse kos sppi KE TEGUH IRAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2600', 3200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembelian Sayur KE JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9719000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9719000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Belanja kompor dan peralatan KE ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2900', 6024000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6024000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembayaran KE JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 355000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 355000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Talangan ngaringan KE MOCH WAHYU SUDRAJAD', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 272000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 272000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Reimbursement dana KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 495000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 495000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Payment telur KE DICKY RHEZA WIBAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pemindahan dana DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 134700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 134700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Uang bensin KE RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pemindahan dana DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 78300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 78300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Payment pisang KE MOH MIFTAHUDIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3975000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3975000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Reimburse dana talangan KE KUNTI ULFA TARROHMI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18100100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18100100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Reimburse dana talangan KE GIWANTORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 222000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 222000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Uang bensin KE IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembelian kecap lele KE GALIH ADI NUGROHO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2460000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2460000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembayaran Sewa Mobil KE MUHAMAD NASIR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 3250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Talangan Senenan KE MUHAMMAD PUTRA ANDIKA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3677000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3677000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembayaran Talangan KE FAHRUDIN ALI NIZAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16173200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16173200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Pembelian Telur Putu KE DESI LESTARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4264000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4264000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Talangan Bondo KE AUREOLA BEATRIZ KAWI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9019650.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9019650.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-03', 'Penerimaan dana DARI MFAJAR ADITYA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 75000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 75000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembayaran KE ANNA ROSANA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2163500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2163500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Payment tepung KE NJOTO WIDJOJO SEPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2556000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2556000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Payment rafia dan transportasi KE LIEM CHUI FANG', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4635500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4635500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Payment minyak goreng KE DEVINA ANTONIA SALIM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Payment beras 70 sak KE MICHAEL SATYA HARAHAP', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 22925000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 22925000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembayaran Toko Setiadi KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 332500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 332500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Reimburse Toll KE NUR ARIFIYAH NINGRUM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 428000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 428000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Talangan Grenggeng KE ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1948800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1948800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembayaran Kos KE DWI ADI WIJAYANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2600', 700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Jalan dan Bensin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembelian Dori dan Bahan baku KE SARANA PATRA JATENG', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 48039000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 48039000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembayaran Talangan KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 772000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 772000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Talangan Pangkah KE WAWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8771500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8771500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Jalan dan Bensin KE SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembelian Sayur KE JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15337500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15337500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembayaran Buah KE MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17767500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17767500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Jalan dan Bensin KE JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembayaran Operasional KE WIMBY MARADITYA INDE', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1474000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1474000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Reimburse Susu - ANDINA LUN FELITA KI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 1019500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1019500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pembayaran Roti senenan ke NOFI MERTA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9478000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9478000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Reimburse dana talangan - AUREOLA BEATRIZ KAWI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6405000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6405000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Pemindahan dana dari KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 19600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 19600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'DP 50% roti pizza - KHOIRUL WINDAWATI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4418000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4418000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-04', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran ke RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Uang Jalan dan Bensin - SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Uang Jalan dan Uang - IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Uang Jalan dan Uang - JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Sewa Mobil - QURNIAWAN ADI UTOMO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 4000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Toko Seti ke IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4885000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4885000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pemindahan dana dari KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 119200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 119200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pemindahan dana dari KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 67500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 67500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Talangan Grenggeng ke ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8927000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8927000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Talangan Grobogan - FITRIA NITA WITANTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 30945000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 30945000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Sewa Mobil - NURIZAL ARIEF RACHMAD SU', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 1100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer ATM dari KOPERASI KONSUMEN BERSATU MAKMUR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 30500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 30500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer ATM dari KOPERASI KONSUMEN BHAKTI SENTOSA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 26500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 26500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Bumbu ke TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 34812500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 34812500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Sayur - JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16424500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16424500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Buah - MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 55727500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 55727500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Roti - RIDWAN HARHARIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11299700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11299700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Kentang - ANIS WIDIYANTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Reimburse Toll - SELSIE ANGGELA PUTRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 228000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 228000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembelian Plastik Packing - ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 1600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran Gas Pabrik - WAHYU SETIAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 210000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 210000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Cicilan mobil astra ke ALYA NOVITA SISWATI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 5300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Cicilan mobil kontra', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 11525000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11525000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Angsuran mobil grand', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 5350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Cicilan mobil kontra', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 11525000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11525000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Cicilan grandmax pick-up - ABANG BAGINDA MUHAMMAD MAHFUZ', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 4094600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4094600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Cicilan mobil kontra', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 11525000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11525000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembelian susu - DESI LESTARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Talangan Senenan - MFAJAR ADITYA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1785000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1785000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembayaran gas kedung banteng - SUSANTI NOVITA DEWI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4392000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4392000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembelian susu gondang - MUHAMMD GOFARUDIN ZAKARIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4408000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4408000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Pembelian roti abon dan roti - KHOIRUL WINDAWATI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4417500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4417500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-05', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'UBP Payment', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 21441100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 21441100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse bbm susu ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 150000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 150000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment caping YOHANES JERRYKO KANTANIO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'TRANSFER TEGAL DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 113400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 113400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Pemindahan dana DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 58400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 58400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'UBP Payment', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 214376.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 214376.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bayar sewa mobil MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse dana talan KE ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18781600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18781600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment plastik toko LIEM CHUI FANG', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3137500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3137500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse dana talan KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12804000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12804000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Pembayaran sewa mobil MUHAMAD NASIR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment pisang MOH MIFTAHUDIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3038000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3038000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse dana talan WAWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10107000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10107000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse dana talan FAHRUDIN ALI NIZAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1361500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1361500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse dana talan MUHAMMD GOFARUDIN ZAKARIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 22500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 22500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse dana talan GIWANTORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13864500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13864500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment buah CANDRA RISMAVIKA YAD', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5337300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5337300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment kue jepara KE NOFI MERTA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 22827500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 22827500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Cicilan mobil pickup ADIRA TEGUH IRAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 5100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Cicilan mobil pickup TEGUH IRAWAN - PT BCA FINANCE', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 4833600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4833600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment lampu ruangan ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1301', 45000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 45000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment toko harmony SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 474575.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 474575.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'UBP Payment', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1000.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 245011.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 245011.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 904000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 904000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Reimburse dana talan KUNTI ULFA TARROHMI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6692350.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6692350.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment kentang frozen ANIS WIDIYANTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6450000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Payment mama lemon ARODAL FAUSAL', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Uang bensin SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-06', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Cicilan mobil box IMBANG SETIAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 16500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Pembelian freezer KE ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2900', 5682500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5682500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Payment plastik wrap ASIH PEBIYOLA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 315000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 315000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Reimburse air galon ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 100800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 100800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-07', 'Incoming transfer JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 896250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 896250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Payment tepung terigu NJOTO WIDJOJO SEPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2130000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2130000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Bank Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pemindahan dana DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 75300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 75300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Unspecified Payment', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19650000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19650000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Penerimaan dana dari KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 96800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 96800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Penerimaan dana dari KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 47900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 47900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Penerimaan dana dari KOPERASI KONSUMEN BHAKTI SENTOSA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 2000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 2000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Penerimaan dana dari KOPERASI KONSUMEN BERSATU MAKMUR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 38000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Penerimaan dana dari KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 26700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 26700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Uang kos AK Bondo ke AUREOLA BEATRIZ KAWITRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2600', 750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 750000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Reimburse dana talangan ke AUREOLA BEATRIZ KAWITRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14872000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14872000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Uang Jalan dan Uang ke IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Uang Jalan dan Uang ke SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Uang Jalan dan Uang ke JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 361000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 361000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Uang Jalan dan Uang ke RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembelian Semangka ke LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2040000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2040000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Buah ke MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17414000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17414000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Talangan Karanggonda ke MUHAMMD GOFARUDIN ZAKARIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 22457500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 22457500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Buah ke MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 54297000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 54297000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Ayam Ming ke SAMACO SEMESTA NIAGA PT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 153772850.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 153772850.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Talangan Senenan ke MFAJAR ADITYA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5606600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5606600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Talangan Senenan ke ERSA AYU HAMIDAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2347400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2347400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran E-toll ke SELSIE ANGGELA PUTRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 269500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 269500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Penerimaan dana dari KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 185500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 185500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Reimburse bbm dan e-toll ke ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 180000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 180000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Reimburse dana talangan ke FITRIA NITA WITANTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 41103000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 41103000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran tahu tempe ke RIZKI ARIF NUGROHO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 25790550.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 25790550.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran bumbu ke TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14995000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14995000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran buah nota ke MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 25559500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 25559500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Reimburse dana talangan ke FANY NATASYAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 165000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 165000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran sayur tgl 8 ke JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16435500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16435500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Reimburse produksi susu ke ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 7653954.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7653954.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Pembayaran Uang bensin dan etoll ke IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 180000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 180000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-08', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran tepung, garam ke NJOTO WIDJOJO SEPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5485000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5485000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran beras 60 sak ke MICHAEL SATYA HARAHAP', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19650000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19650000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran minyak ke DEVINA ANTONIA SALIM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9750000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran toko ujung ke LIEM CHUI FANG', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2140000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2140000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembelian susu mimi vanilla ke BONDAN PRASETIO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran Susu ke ARIF MAHALI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 38100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 38100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran uang jalan dan bensin ke SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran uang jalan dan bensin ke RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 370000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 370000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembelian tusuk sate dan aluminium ke SELSIE ANGGELA PUTRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 429500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 429500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran uang jalan dan bensin ke JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 359000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 359000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'uang jalan dan bensin IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'uang jalan RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'TOKO SETIA MCM InhouseTrf KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 137000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 137000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'LIANG NIO Silicon capping', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Reimburse telur puyu MUHAMMAD PUTRA ANDIKA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 50000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 50000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'talangan grenggeng MCM InhouseTrf KE ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5317600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5317600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'perbaikan mobil box MCM InhouseTrf KE NYONI LAKSANA GRAHA SETYA PUTRA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 4500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'bahan kering bondo MCM InhouseTrf KE NOFI MERTA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6171250.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6171250.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Pembayaran RUSMIATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-09', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment tepung terig NJOTO WIDJOJO SEPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2130000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2130000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment mama lemon ARODAL FAUSAL', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment susu ultra ANNA ROSANA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2550000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2550000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Uang bensin RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 560000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Uang bensin SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 370000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 370000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Uang bensin IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 406000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 406000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Uang bensin JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 370000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 370000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Pemindahan dana DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 400100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 400100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Pemindahan dana DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 31400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 31400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'UBP60218960802FFFFFF896082125891494', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1200', 1000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1000.0 FROM new_journal UNION ALL
SELECT id, '6-1300', 265300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 265300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Reimburse dana talangan ERSA AYU HAMIDAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4228500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4228500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment bumbu nota t MCM InhouseTrf KE TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11946000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11946000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment bumbu nota t MCM InhouseTrf KE TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15418000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15418000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17379000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17379000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment gas QURNIAWAN ADI UTOMO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 27600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 27600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Dana kaos seragam re MCM InhouseTrf KE TEGUH IRAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2900', 45095000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 45095000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Reimburse dana talangan KUNTI ULFA TARROHMI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11654600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11654600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 27662000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 27662000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment roti burger RIDWAN HARHARIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1988000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1988000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment sayur nota t JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14854000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14854000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment barang opera WIMBY MARADITYA INDERA KUSUMAS', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2595000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2595000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment pisang MOH MIFTAHUDIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3038000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3038000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Reimburse dana talangan WAWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 26008000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 26008000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment telur 1000kg DICKY RHEZA WIBAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 27700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 27700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment telur 200kg DICKY RHEZA WIBAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5560000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment sayur nota t JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14249000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14249000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment pie susu dan MCM InhouseTrf KE NOFI MERTA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1580000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1580000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Payment pisang sppg NOVITA DWI HIDAYATI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3060000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3060000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Reimburse dana talangan MCM InhouseTrf KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2708500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2708500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Uang bensin IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 180000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 180000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-10', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Pembayaran Sriwijaya NJOTO WIDJOJO SEPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2408000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2408000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Pembelian beras MICHAEL SATYA HARAHAP', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19650000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19650000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'GAS (SUSU) MCM InhouseTrf KE MUKTIAJI ROFIANDARU', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 220000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 220000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'REIMBURSE SUSU ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 1629480.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1629480.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'uang jalan dan bensi SUGIYANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'uang jalan dan bensi RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'uang jalan dan bensi SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'uang jalan dan bensi JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 361000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 361000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'talangan kedungbante GIWANTORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7735000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7735000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Talangan bondo tangg AUREOLA BEATRIZ KAWITRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8659500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8659500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Pembelian Lele pulokulon DHINI MADYANINGSIH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Payment SPJ KE SARANA PATRA JATENG', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 29446000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 29446000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Payment champ burger ANIS WIDIYANTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8115000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8115000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Pembayaran bumbu not KE TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5245000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5245000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Payment sayur nota t JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15181500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15181500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Payment roti burger RIDWAN HARHARIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6565000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6565000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 35214000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 35214000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'MCM InhouseTrf DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 142300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 142300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'MCM InhouseTrf DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 75400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 75400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Pembayaran Talangan KE ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12325000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12325000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Pembayaran Kacang ANNA ROSANA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 323000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 323000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Pembayaran Talangan KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3847000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3847000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Ayam Boneless dan Ro KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9720000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9720000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'teknisi susu INDRA KURNIAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-11', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Payment susu segar SURATMAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 482850.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 482850.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Payment minyak goren LAURA IRLANITA RAHARDJA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15075000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15075000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'toko setia KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2748100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2748100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'beras banyumanik MARTHEN YUNUS HARSONO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1995000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1995000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Pembelian Kacang Tel ANNA ROSANA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1232500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1232500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'uang jalan dan bensi SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'uang jalan dan bensi RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'uang jalan dan bensi JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 364000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 364000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'uang jalan dan bensi SUGIYANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'susu mimi putih KE BONDAN PRASETIO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'pembayaran etoll SELSIE ANGGELA PUTRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 424500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 424500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Payment bumbu pak gu KE TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7440000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7440000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Reimburse isi bbm pe SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 69246000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 69246000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Payment telur 300kg DICKY RHEZA WIBAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8340000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8340000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Reimburse stiker sus ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 1679000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1679000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Reimburse dana talan ERSA AYU HAMIDAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Payment roti rasa da RIDWAN HARHARIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4897200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4897200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Reimburse dana talan MUHAMMD GOFARUDIN ZAKARIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9528500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9528500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Biaya Transfer', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Talangan talang KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2246000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2246000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'snack jepara MCM InhouseTrf KE NOFI MERTA Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18991000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18991000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Reimburse dana talan MCM InhouseTrf KE ANDRI SETYABUDI Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1921000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1921000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Reimburse susu karan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3364000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3364000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'DARI KOPERASI KONSUMEN BHAKTI SENTOSA MA Transfer ATM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 49000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 49000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'DARI KOPERASI KONSUMEN BERSATU MAKMUR SE Transfer ATM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 33000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 33000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'reimburse susu bondo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4640000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4640000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Payment sayur nota t', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18469500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18469500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Bayar sewa 6 unit mo', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 33800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 33800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 216000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 216000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-12', 'MONTHLY CARD CHARGE', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 10000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Reimburse bbm pengir', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 152500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 152500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Uang bensin 200k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 442000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 442000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN BAHARI BERDIKARI Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 53400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 53400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN PERSATUAN BHAKTI Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 75700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 75700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN SATU ASA NUSANTAR Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 223000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 223000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Reimburse dana talan MCM InhouseTrf KE LAILI FITRIYATIN Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1738000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1738000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7479000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7479000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Reimburse dana talan MCM InhouseTrf KE ANDRI SETYABUDI Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16088300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16088300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Payment kentang froz', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5362500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5362500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17767850.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17767850.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-13', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-14', 'JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 763725.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 763725.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-14', 'DP 30% Goodybag MCM InhouseTrf KE APRIANA J. R. CORPUTTY Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12660000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12660000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-14', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9131000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9131000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-14', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-14', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13491000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13491000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-14', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-15', 'Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 69848400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 69848400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-15', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-15', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN BAHARI BERDIKARI Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 59400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 59400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-15', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN SATU ASA NUSANTAR Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 71100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 71100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-15', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN PERSATUAN BHAKTI Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 139900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 139900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-15', 'Payment pisang ambon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5111000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5111000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-15', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal UNION ALL
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-16', 'Kasbon sim', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-16', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-16', 'Refund supplier', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4366000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4366000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-16', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-17', 'DP 30% Goodybag MCM InhouseTrf KE APRIANA J. R. CORPUTTY Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3420000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3420000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-17', 'Payment tempe & tahu', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 30505900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 30505900.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-17', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-18', 'Pembayaran sewa mobi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 11000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-18', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-19', 'Pelunasan goodybag MCM InhouseTrf KE APRIANA J. R. CORPUTTY Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 37520000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 37520000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN BAHARI BERDIKARI Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 76800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 76800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN SATU ASA NUSANTAR Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 65200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 65200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Payment ayam periode', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 179137215.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 179137215.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Payment plastik toko', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2599200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2599200.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Payment sari kacang', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Payment susu indomil MCM InhouseTrf KE EKA YULIANA Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 24200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 24200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Payment cup plastik', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 740000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 740000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Uang bensin belanja - JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 50000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 50000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Payment toko setia - IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2568500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2568500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Pembelian Sumber rejeki - NIKA PRASETYA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 945400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 945400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Bbm pengambilan susu - IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Reimburse produksi - ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 344700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 344700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-20', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Payment toko kasih - ANNA ROSANA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Pembayaran toko kasi - TJAN TING GWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 12703000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12703000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Uang bensin belanja - SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Payment sari kacang - BONDAN PRASETIO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Reimburse dana talangan - MUHAMMD GOFARUDIN ZAKARIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Reimburse sppg ngari - MOCH WAHYU SUDRAJAD', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 898000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 898000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Payment toko setia - IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 492500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 492500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Transfer masuk dari KOPERASI KONSUMEN BHAKTI SENTOSA MA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 18800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 18800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Transfer masuk dari KOPERASI KONSUMEN BERSATU MAKMUR SE', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 17100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 17100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Pemindahan dana dari KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 95200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 95200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Payment snack jepara - NOFI MERTA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1030000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1030000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Payment susu 56 dus - SETYO NINGSIH HARYAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6608000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6608000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-21', 'Pembayaran UBP', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 13325000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13325000.0 FROM new_journal UNION ALL
SELECT id, '6-2700', 13325000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13325000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment susu 150 dus - SETYO NINGSIH HARYAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Reimburse pembelian - LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1560000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1560000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Uang bensin 300k + u - SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Uang bensin 300k + u - JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Uang bensin 300k + u - RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Uang jalan 50k - SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 50000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 50000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Uang bensin 300k + u - JOVIE AGUNG PURNAMA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Reimburse isi e-toll - SELSIE ANGGELA PUTRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 425000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 425000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment susu frisian - INDAH ANI SINTIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 22400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 22400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment bumbu nota t - TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 321000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 321000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment roti nota tg - RIDWAN HARHARIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9140400.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9140400.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment ice cube pro - ILLA MASRIFAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 90000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 90000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment sayur nota t - JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16668500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16668500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment kentang froz - SARANA PATRA JATENG', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6291000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6291000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment sandal anti - WIRA PUTRA JASA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 450000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 450000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Reimburse belanja su - NUR ARIFIYAH NINGRUM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 351000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 351000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment telur 1050kg - DICKY RHEZA WIBAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 29715000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 29715000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment buah nota tg - MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 53827500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 53827500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment gas produksi - WAHYU SETIAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1200', 420000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 420000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Payment cimory - MOH MIFTAHUDIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 19720000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 19720000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Uang bensin dan jalan - RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Uang jalan dan bensin - SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-22', 'Biaya Admin Transaksi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Payment sari kacang MCM InhouseTrf KE BONDAN PRASETIO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 20000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 20000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 80200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 80200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931139037 CENAIDJA /KHOIRUL WINDAWATI DP Snack', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 14000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 14000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931139037 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931139043 PDJGIDJ1/WIMBY MARADITYA INDERA KUSUMAS Payment sunlight', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1600000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1600000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931139043 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Payment toko setia MCM InhouseTrf KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2047500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2047500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931176139 BRINIDJA /JUMAWAN uang jalan dan bensi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 355000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 355000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931176139 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931185817 BRINIDJA/NIKA PRASETYA Payment sumber rejek', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4056000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4056000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931185817 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931197800 CENAIDJA/SETIA BUDI ADI Payment plastik shri', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 685000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 685000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931197800 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931198154 BNINIDJA /MUHAMMD GOFARUDIN ZAKARIA Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4741071.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4741071.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931198154 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931203056 SSPIIDJA /SUNGKAR SURYO SAPUTRO Uang bensin 300k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931203056 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931203058 CENAIDJA /RISDIANTO Uang bensin 300k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931203058 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931203060 CENAIDJA/JOVIE AGUNG PURNAMA Uang bensin 300k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931203060 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 27300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 27300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Payment bumbu nota t MCM InhouseTrf KE TRI GUNAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2709000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2709000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931217575 CENAIDJA /RIDWAN HARHARIANTO Payment roti nota tg', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6465000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6465000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931217575 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931217579 CENAIDJA /SELSIE ANGGELA PUTRI Reimburse isi e-toll', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 223000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 223000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931217579 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Reimburse dana talan MCM InhouseTrf KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6504000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6504000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Reimburse dana talan MCM InhouseTrf KE ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2964600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2964600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Payment snack jepara MCM InhouseTrf KE NOFI MERTA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13755000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13755000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 10762000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10762000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931294102 SSPIIDJA/ERSA AYU HAMIDAH Payment telur senena', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3990000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3990000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931294102 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931336216 BRINIDJA /GIWANTORO Dana talangan kedung', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931336216 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931362067 BNINIDJA/SATRIA CESAR BINTANG KUSUMA Payment susu indomil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 36000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 36000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', '20260223BMRIIDJA010O9931362067 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'DARI KOPERASI KONSUMEN BERSATU MAKMUR SE Transfer ATM S1RK1CFS /6770830271/ATM-BANYUMANIK', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 6000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 6000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-23', 'Reimburse dana talan MCM InhouseTrf KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4066000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4066000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931417683 BRINIDJA /JUMAWAN Uang bensin 300k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931417683 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931439247 CENAIDJA/JOVIE AGUNG PURNAMA Uang bensin 300k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931439247 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931439506 CENAIDJA /RISDIANTO Uang bensin 300k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931439508 SSPIIDJA /SUNGKAR SURYO SAPUTRO Uang bensin 300k + u', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931439506 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931439508 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'MCM InhouseTrf DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 14000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 14000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Payment toko setia MCM InhouseTrf KE IWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 189000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 189000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931478469 CENAIDJA/ANNA ROSANA Payment kacang oven', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1334500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1334500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931478469 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Reimburse pembayaran MCM InhouseTrf KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931495593 PDJGIDJ1 /MUHAMMAD ARIFIN Fee sewa mobil blind', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1700', 5200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931495593 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 37000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 37000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Dana talangan susu t MCM InhouseTrf KE LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6646000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6646000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 38700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931628776 BNINIDJA /AUREOLA BEATRIZ KAWITRI Dana talangan telur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931628776 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Pemindahan dana MCM InhouseTrf DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 36000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 36000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Reimburse isi e-toll MCM InhouseTrf KE NUR ARIFIYAH NINGRUM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 231000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 231000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931630532 BRINIDJA /GIWANTORO Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9482700.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9482700.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931630532 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931630534 BRINIDJA/MOH MIFTAHUDIN Payment pisang ambon', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 8025000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8025000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931630534 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931630537 BRINIDJA/JAUZA HELMI IRFANI Payment sayur dan ka', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 33069500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 33069500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931630537 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931631485 CENAIDJA /RIDWAN HARHARIANTO Payment roti kencana', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7531100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7531100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931631485 99102', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Payment susu ultra m MCM InhouseTrf KE BONDAN PRASETIO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', '20260224BMRIIDJA010O9931641575 SSPIIDJA/FANY NATASYAH Reimburse dana talan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 117500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 117500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Reimburse dana talangan Wawan Setiadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4944000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4944000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-24', 'Dana talangan Laili Fitriyatin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4003000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4003000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Penerimaan dana dari Koperasi Konsumen Satu Asa Nusantara', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 12700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 12700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Penerimaan dana dari Koperasi Konsumen Bersatu Makmur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 24800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 24800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Payment Sumber Rejek (Nika Prasetya)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 360500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 360500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Penerimaan dana dari Koperasi Konsumen Bahari Berdikari', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 46100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 46100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Penerimaan dana dari Koperasi Konsumen Satu Asa Nusantara', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 38200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Penerimaan dana dari Koperasi Konsumen Persatuan Bhakti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 46000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 46000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Uang bensin Jumawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Payment Kacang Telur (Anna Rosana)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1207000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1207000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Uang bensin Jovie Agung Purnama', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Uang bensin Risdianto', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Reimburse dana talangan Wawan Setiadi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9218000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9218000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Uang bensin Sungkar Suryo Saputro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Payment Roti Kencana (Ridwan Harharianto)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10444100.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10444100.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Reimburse dana talangan Kunti Ulfa Tarrohmi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11134500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11134500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Reimburse dana talangan Aureola Beatriz Kawi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 11077750.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11077750.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Reimburse dana talangan Andri Setyabudi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4775000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4775000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Dana talangan Laili Fitriyatin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 18288000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18288000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Uang bensin Sungkar Suryo Saputro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1900', 50000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 50000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Penerimaan dana dari Koperasi Konsumen Bhakti Sentosa', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 21000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 21000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Penerimaan dana dari Koperasi Konsumen Bersatu Makmur', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 22000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 22000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Payment Susu (Niluh Putu Pratiwi S)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 28224000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 28224000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-25', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse dana talangan Laili Fitriyatin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10852000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10852000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Sumber Rejek (Nika Prasetya)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 268000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 268000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Toko Setia (Iwan Setiadi)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 351000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 351000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Roti Jepara (Nofi Merta)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 43538000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 43538000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Sayur (Jauza Helmi Irfani)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 17640000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17640000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Uang bensin Sungkar Suryo Saputro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Uang bensin Jumawan', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Uang bensin Risdianto', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Uang bensin Jovie Agung Purnama', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 350000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 350000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse dana talangan Andri Setyabudi', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 6410500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6410500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Marie Regal (Anna Rosana)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1269000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1269000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse Isi E-Toll (Selsie Anggela Putri)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 242000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 242000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Penerimaan dana dari Koperasi Konsumen Persatuan Bhakti', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 50400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Penerimaan dana dari Koperasi Konsumen Satu Asa Nusantara', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 37900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 37900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse dana talangan Giwantoro', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2155500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2155500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse dana talangan Laili Fitriyatin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3796000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3796000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse Isi E-Toll (Nur Arifiyah Ningrum)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2300', 201000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 201000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Susu Indomilk (Niluh Putu Pratiwi S)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 10976000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 10976000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Telur (Setyo Ningsih Haryan)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 5510000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5510000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse dana talangan Laili Fitriyatin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 4704000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 4704000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Pelunasan Snack (Khoirul Windawati)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 13275300.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 13275300.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Bank Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment Pisang (Moh Miftahudin)', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 21520500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 21520500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Payment telur nota t99102 DICKY RHEZA WIBAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 39184000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 39184000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse dana talan MUHAMMD GOFARUDIN ZAKARIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 7029000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7029000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Transfer ATM DARI KOPERASI KONSUMEN BHAKTI SENTOSA MA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 34700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 34700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-26', 'Reimburse dana talan LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3332000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3332000.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 2028600.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2028600.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Penerimaan dana dari JAUZA HELMI IRFANI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 625000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '5-1100', 0.0, 625000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Reimburse dana talan ERSA AYU HAMIDAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 15018000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15018000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Pemindahan dana DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 52100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 52100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Pemindahan dana DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 16000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 16000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Pemindahan dana DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 15000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 15000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Payment susu indomil ARIF MAHALI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 31200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 31200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Payment ayam nota tg SAMACO SEMESTA NIAGA PT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 27449980.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 27449980.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Uang jalan dan bensin SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Biaya service truck SUN STAR MOTOR PT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 3124472.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3124472.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'DP Mobil ANDI HARISA PANE', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 68300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 68300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Pemindahan dana DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 22700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 22700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-27', 'Pemindahan dana DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 26000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 26000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pemindahan dana DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 44900000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 44900000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 20645000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 20645000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Reimburse dana talan GIWANTORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 16847500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 16847500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment kulit pangsi SUPRAPTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2277000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2277000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment telur 15kg INDIRA EGA OCTAMI NASUTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 430000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 430000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 30711000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 30711000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 24313500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 24313500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pemindahan dana DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 22000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 22000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Uang bensin SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2500', 100000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 100000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Reimburse dana talan WAWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 9256000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 9256000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment goodybag APRIANA J. R. CORPUTTY', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 250000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 250000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment gas nota tgl QURNIAWAN ADI UTOMO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-3000', 5160000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5160000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Angsuran mobil', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-2700', 11525000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 11525000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Transfer Fee', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 6500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 6500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Reimburse dana talan ANDRI SETYABUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 3277000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3277000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pemindahan dana DARI KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 120400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 120400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pemindahan dana DARI KOPERASI KONSUMEN SATU ASA NUSANTAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 34200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 0.0, 34200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'DP kacang polong LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 2000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Reimburse dana talan LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 692000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 692000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Payment buah nota tg MUHAMMAD JOAN ARIQA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 64505000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 64505000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Reimburse dana talan ERSA AYU HAMIDAH', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '5-1100', 1828800.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1828800.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya transfer/admin', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 2500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Biaya Adm', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1100', 12500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Bunga Bank', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 37445.69, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1100', 0.0, 37445.69 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pajak', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '9-1400', 7489.14, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 7489.14 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Transfer dari KOPERASI KONSUMEN BERSATU MAKMUR SE', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 13200000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 0.0, 13200000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Transfer dari KOPERASI KONSUMEN BHAKTI SENTOSA MA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 50000000.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 50000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 0.0, 50000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 NUR ARIFIYAH NINGRUM', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 8040000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 8040000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 JUMAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 3070000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3070000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 RISDIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 3070000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3070000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 NAFIDHA ANIS MAILI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 3540000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3540000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 ALYA NOVITA SISWATI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 5540000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5540000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 CAISAR MALDINI ANWAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 3510000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3510000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 SUMARMAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2070000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2070000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 SELSIE ANGGELA PUTRI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 5540000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5540000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 IKHWAN ANGGORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 1980000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 1980000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 SUNGKAR SURYO SAPUTRO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2400000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2400000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 JOVIE AGUNG PURNAMA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 780000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 780000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 SUMARMAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 3070000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3070000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pindah Dana Jepara dari KOPERASI KONSUMEN BAHARI BERDIKARI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 131500000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 0.0, 131500000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pemindahan dana dari KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 38300000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 38300000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 WAHYUDI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2320000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2320000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 TAUFIK HIDAYAT', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2750000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 ADITYA ARI NUGROHO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2780000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2780000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 AFID SAPUTRA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 826666.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 826666.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 HENDRA SUHENDAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2320000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2320000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 NUR AHMAD AFIFI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2780000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2780000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 AMANDA ODIVIANI AYYASYI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 5570000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5570000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 DINAR NANDA ROMANTIKA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2750000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2750000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 ANDINA LUN FELITA KINASI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 5570000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 5570000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif TEGUH IRAWAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 17000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 17000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif SPPI, PIC WAWAN SETIADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 18000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 18000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif SPPI, PIC LAILI FITRIYATIN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 12000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif FITRIA NITA WITANTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 39000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 39000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif SPPI, PIC GIWANTORO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 15000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 15000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif Februari QURNIAWAN ADI UTOMO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 3000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 3000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif SPPI, PIC YOGA BACTIAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 12000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif SPPI, PIC KUNTI ULFA TARROHMI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 12000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif SPPI, PIC MUHAMMD GOFARUDIN ZAKARIA', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 12000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Insentif SPPI, PIC BOBBY ALFIANTO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 12000000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 12000000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Gaji Februari 2026 AGUS SUPARNO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '6-1500', 2320000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1102', 0.0, 2320000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Pemindahan dana DARI KOPERASI KONSUMEN PERSATUAN BHAKTI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1102', 67700000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 0.0, 67700000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Penyesuaian', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 477819900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1200', 0.0, 477819900.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 475074170.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1400', 0.0, 475074170.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 430932050.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1700', 0.0, 430932050.0 FROM new_journal UNION ALL
SELECT id, '1-1101', 422267290.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1100', 0.0, 422267290.0 FROM new_journal UNION ALL
SELECT id, '1-1106', 377711450.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2000', 0.0, 377711450.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 345613650.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1600', 0.0, 345613650.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 321211200.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2300', 0.0, 321211200.0 FROM new_journal UNION ALL
SELECT id, '1-1104', 311996900.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1900', 0.0, 311996900.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 274983000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2200', 0.0, 274983000.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 253218648.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-2400', 0.0, 253218648.0 FROM new_journal UNION ALL
SELECT id, '1-1103', 231895000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '4-1500', 0.0, 231895000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'SEWA MOBIL BONDO', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 8280000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 8280000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'SEWA MOBIL KARANGANYAR', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1106', 5974500.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 5974500.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'SEWA MOBIL NGARINGAN', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 2304000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 2304000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'SEWA MOBIL KARANGGONDANG', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1101', 10800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 10800000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'SEWA MOBIL SEDADI', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1103', 11260000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 11260000.0 FROM new_journal;

WITH new_journal AS (
    INSERT INTO journal_entries (transaction_date, description, entry_type) VALUES ('2026-02-28', 'Sewa Mobil Pangkah', 'MANUAL') RETURNING id
)
INSERT INTO journal_lines (journal_id, account_code, debit_amount, credit_amount)
SELECT id, '1-1105', 4800000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 4800000.0 FROM new_journal UNION ALL
SELECT id, '1-1105', 5630000.0, 0.0 FROM new_journal UNION ALL
SELECT id, '8-1300', 0.0, 5630000.0 FROM new_journal;

