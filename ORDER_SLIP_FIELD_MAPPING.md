# Order Slip Form Field to Database Column Mapping

## Database Table: `tbl_order_slip`

### Field Mapping

| Form Field (JavaScript) | Database Column | Data Type | Description |
|------------------------|-----------------|-----------|-------------|
| `id` | `id` | BIGINT (Primary Key, Auto-increment) | Unique identifier for each record |
| `seriesNumber` | `doc_num` | VARCHAR(50) | Document/Series number |
| `branch` | `branch` | VARCHAR(255) | Branch name |
| `vendorCode` | `vendor_code` | VARCHAR(50) | Vendor code |
| `vendorName` | `vendor_name` | VARCHAR(255) | Vendor name |
| `articleNo` | `article_num` | VARCHAR(100) | Article number |
| `articleDescription` | `article_description` | VARCHAR(500) | Article description |
| `endingInvtyQty` | `ending_inv_qty` | DECIMAL(10,2) | Ending inventory quantity |
| `endingInvtyUom` | `ending_inv_uom` | VARCHAR(50) | Ending inventory unit of measure |
| `salesOrderQty` | `sales_order_qty` | DECIMAL(10,2) | Sales order quantity |
| `salesOrderUom` | `sales_order_uom` | VARCHAR(50) | Sales order unit of measure |
| - | `status_id` | INT | Status ID (foreign key to status table) |
| - | `date_created` | TIMESTAMP | Date and time when record was created |
| - | `created_by` | INT | User ID who created the record (foreign key to users table) |

### Notes:
- Each article/item in an order slip will be stored as a separate row
- Multiple articles with the same `doc_num` belong to the same order slip
- `status_id` and `created_by` are not currently in the form but should be added for proper tracking
- `date_created` will be automatically set by the database

