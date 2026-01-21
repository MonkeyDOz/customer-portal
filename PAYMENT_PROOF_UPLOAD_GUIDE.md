# Payment Proof Upload Guide - Simple Step-by-Step

## 📋 What is Payment Proof Upload?

Think of it like this:
- **FBL5H Upload** = Your shopping list (all the bills you need to pay)
- **Payment Proof Upload** = Your receipts (proof that you paid those bills)

---

## 🎯 Step-by-Step Guide (Like Explaining to a Child)

### **Step 1: Look at Your FBL5H List (The Shopping List)**

From your FBL5H screenshot, you have bills like:
- Document Number: `9892900292` for METROLANE HOLDINGS INC. - Amount: ₱68,486.96
- Document Number: `3731211240` for GRAND ENTERPRISE CORP. - Amount: ₱93,413.77
- Document Number: `1032200231` for EVERGREEN ENTERPRISE INC. - Amount: ₱23,661.39

**Remember:** The "Document Number" is like the bill number you need to pay.

---

### **Step 2: Get Your Payment Receipts**

When you pay a bill, you get a receipt or proof of payment. This could be:
- A bank transfer receipt (PDF or image)
- A check image
- A payment confirmation screenshot
- Any document that shows you paid

**Example:** You paid for Document Number `9892900292`, so you have a bank receipt showing this payment.

---

### **Step 3: Rename Your Receipt Files (The Magic Step!)**

This is the most important step! You need to name your files so the computer knows which bill you paid.

#### ✅ **GOOD Filename Examples:**

Based on your FBL5H Document Numbers, here are good filenames:

```
SI-9892900292.pdf
SI-3731211240.jpg
SI-1032200231.png
```

Or you can use:

```
9892900292.pdf
3731211240.jpg
1032200231.png
```

Or with invoice prefix:

```
Invoice-9892900292.pdf
INV-3731211240.jpg
```

Or with payment prefix:

```
Payment-SI-9892900292.pdf
PAY-9892900292.jpg
```

#### ❌ **BAD Filename Examples (Don't Use These):**

```
receipt.pdf                    ❌ (No SI number!)
payment_january.pdf            ❌ (No SI number!)
metrolane_payment.pdf          ❌ (No SI number!)
```

**Why?** The computer needs to see the Document Number in the filename to match it to your bill!

---

### **Step 4: Upload Multiple Files at Once (Batch Upload)**

You can upload many payment proofs at the same time!

**Example:** If you paid 3 bills, you can upload all 3 files together:

```
Files to upload:
1. SI-9892900292.pdf
2. SI-3731211240.jpg
3. SI-1032200231.png
```

The system will:
1. Look at each filename
2. Find the SI number (like `9892900292`)
3. Match it to the bill in your FBL5H list
4. Mark that bill as "paid" or "partially paid"

---

### **Step 5: Check the Results**

After uploading, the system will show you:
- ✅ Which bills were matched and marked as paid
- ⚠️ Which files couldn't be matched (maybe the SI number was wrong)
- 📊 How much you've paid vs. how much you still owe

---

## 📝 Sample File Structure

### **Scenario: You Paid 3 Bills**

Here's what your payment proof files should look like:

```
Payment Proof Files Folder/
│
├── SI-9892900292.pdf          (Payment for METROLANE HOLDINGS INC.)
├── SI-3731211240.jpg          (Payment for GRAND ENTERPRISE CORP.)
└── SI-1032200231.png          (Payment for EVERGREEN ENTERPRISE INC.)
```

### **What's Inside Each File?**

Each file should be a **proof of payment**, such as:
- Bank transfer receipt showing you sent money
- Check image showing the payment
- Payment confirmation from your bank
- Any document proving you paid

---

## 🎨 Filename Format Rules

### **Rule 1: Include the Document Number**

The filename MUST contain the Document Number from your FBL5H list.

**From FBL5H:** Document Number = `9892900292`  
**Good filename:** `SI-9892900292.pdf` ✅

### **Rule 2: Use Simple Formats**

The computer understands these patterns:

| Pattern | Example | Works? |
|---------|---------|--------|
| `SI-{number}` | `SI-9892900292.pdf` | ✅ Best |
| `{number}` | `9892900292.pdf` | ✅ Good |
| `Invoice-{number}` | `Invoice-9892900292.pdf` | ✅ Good |
| `INV-{number}` | `INV-9892900292.pdf` | ✅ Good |
| `Payment-SI-{number}` | `Payment-SI-9892900292.pdf` | ✅ Good |

### **Rule 3: File Extensions**

You can use any common file format:
- `.pdf` (PDF documents)
- `.jpg` or `.jpeg` (Images)
- `.png` (Images)
- `.gif` (Images)

---

## 📊 Real Example Based on Your FBL5H Data

### **Your FBL5H Data:**
```
Document Number: 9892900292
Customer: METROLANE HOLDINGS INC.
Amount: ₱68,486.96
```

### **Your Payment Proof File Should Be:**
```
Filename: SI-9892900292.pdf
Content: Bank receipt showing payment of ₱68,486.96 to METROLANE HOLDINGS INC.
```

### **After Upload:**
The system will:
1. Read filename: `SI-9892900292.pdf`
2. Extract SI number: `9892900292`
3. Find the bill in FBL5H data
4. Match it to: METROLANE HOLDINGS INC., ₱68,486.96
5. Mark it as **PAID** ✅

---

## 🔄 Complete Workflow Example

### **Day 1: Upload FBL5H (Billing Info)**
```
You upload: FBL5H_Report_January_2024.xlsx
Result: System creates list of all bills
- Bill #9892900292: ₱68,486.96 (METROLANE HOLDINGS INC.)
- Bill #3731211240: ₱93,413.77 (GRAND ENTERPRISE CORP.)
- Bill #1032200231: ₱23,661.39 (EVERGREEN ENTERPRISE INC.)
Status: All bills show as "UNPAID" ❌
```

### **Day 2: Customer Pays Bills**
```
Customer pays:
- Bill #9892900292: Full payment of ₱68,486.96
- Bill #3731211240: Full payment of ₱93,413.77
- Bill #1032200231: Partial payment of ₱10,000.00
```

### **Day 3: Upload Payment Proofs**
```
You upload 3 files:
1. SI-9892900292.pdf (receipt for full payment)
2. SI-3731211240.jpg (receipt for full payment)
3. SI-1032200231.png (receipt for partial payment)
```

### **Day 4: System Updates Status**
```
System automatically:
✅ Bill #9892900292: UNPAID → PAID (₱68,486.96 / ₱68,486.96)
✅ Bill #3731211240: UNPAID → PAID (₱93,413.77 / ₱93,413.77)
⚠️ Bill #1032200231: UNPAID → PARTIAL (₱10,000 / ₱23,661.39)
   Remaining: ₱13,661.39
```

---

## 💡 Tips & Tricks

### **Tip 1: Batch Upload**
Upload all payment proofs at once instead of one by one. It's faster!

### **Tip 2: Use Clear Filenames**
- ✅ Good: `SI-9892900292.pdf`
- ❌ Bad: `receipt1.pdf`, `payment_jan.pdf`

### **Tip 3: Check for Matches**
After uploading, check the "Payment vs SI" report to see which bills were matched.

### **Tip 4: Partial Payments**
If you paid only part of a bill, the system will automatically calculate:
- How much you paid
- How much you still owe
- Payment status: "PARTIAL"

### **Tip 5: Unmatched Files**
If a file can't be matched:
- Check if the SI number in the filename is correct
- Use the "Rematch" button to try again
- Or manually map it to the correct bill

---

## ❓ Common Questions

### **Q: What if I paid multiple bills with one payment?**
**A:** Upload one payment proof file, but make sure the filename includes at least one of the SI numbers. You may need to manually map it to other bills.

### **Q: What if my receipt doesn't have the SI number?**
**A:** You still need to include the SI number in the filename. The filename is what the system uses to match, not the content of the file.

### **Q: Can I upload the same payment proof twice?**
**A:** The system will detect duplicates and warn you, but you can still upload if needed.

### **Q: What if I made a mistake in the filename?**
**A:** You can use the "Rematch" feature or manually map the payment proof to the correct bill.

---

## 📋 Quick Reference Checklist

Before uploading payment proofs:

- [ ] I have the payment receipt/proof file
- [ ] I know the Document Number (SI number) from FBL5H
- [ ] I renamed the file to include the SI number (e.g., `SI-9892900292.pdf`)
- [ ] The file is in a supported format (.pdf, .jpg, .png, etc.)
- [ ] I'm ready to upload multiple files at once (batch upload)

---

## 🎯 Summary

**Remember these 3 simple steps:**

1. **Get your payment receipt** (PDF, image, etc.)
2. **Rename it with the SI number** (e.g., `SI-9892900292.pdf`)
3. **Upload it** to the Payment Proof system

The system will automatically:
- Find the matching bill from your FBL5H data
- Mark it as paid (or partially paid)
- Update your payment status reports

That's it! Simple, right? 🎉
