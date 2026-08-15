import pytest
import httpx
from app.main import app

@pytest.mark.anyio
async def test_customer_crud_flow():
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Create customer
        payload = {
            "customer_name": "The Baya Group",
            "gstin": "29AMUPM7290A1ZK",
            "pan_number": "AMUPM7290A",
            "contact_first_name": "Sneha",
            "contact_last_name": "Balika",
            "email": "accounts@thebaya.com",
            "mobile_country_code": "+91",
            "mobile_number": "9876543210",
            "billing_address": "Mumbai",
            "city": "Bangalore",
            "state": "Karnataka",
            "zip_code": "560100",
            "country": "India",
            "same_as_billing": True
        }
        res = await client.post("/api/customers", json=payload)
        assert res.status_code == 201, res.text
        data = res.json()
        cust_id = data["id"]
        assert data["customer_name"] == "The Baya Group"
        assert data["gstin"] == "29AMUPM7290A1ZK"
        assert data["shipping_address"] == "Mumbai"

        # 2. List customers
        res_list = await client.get("/api/customers")
        assert res_list.status_code == 200
        items = res_list.json()
        assert any(c["id"] == cust_id for c in items)

        # 3. Read single customer
        res_get = await client.get(f"/api/customers/{cust_id}")
        assert res_get.status_code == 200
        assert res_get.json()["email"] == "accounts@thebaya.com"

        # 4. Update customer
        update_payload = {
            "customer_name": "The Baya Group (Updated)",
            "city": "Mumbai",
            "same_as_billing": False,
            "shipping_address": "Separate Shipping Address",
            "shipping_city": "Pune"
        }
        res_update = await client.put(f"/api/customers/{cust_id}", json=update_payload)
        assert res_update.status_code == 200
        updated_data = res_update.json()
        assert updated_data["customer_name"] == "The Baya Group (Updated)"
        assert updated_data["shipping_address"] == "Separate Shipping Address"

        # 5. Delete customer
        res_delete = await client.delete(f"/api/customers/{cust_id}")
        assert res_delete.status_code == 200

        # 6. Verify deletion
        res_get_deleted = await client.get(f"/api/customers/{cust_id}")
        assert res_get_deleted.status_code == 404
