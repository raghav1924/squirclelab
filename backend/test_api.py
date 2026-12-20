import unittest
from fastapi.testclient import TestClient
from backend.main import app


class TestSquircleLabAPI(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_health_and_list_shapes(self):
        health = self.client.get("/api/health")
        self.assertEqual(health.status_code, 200)
        self.assertEqual(health.json()["status"], "ok")

        res = self.client.get("/api/shapes")
        self.assertEqual(res.status_code, 200)
        self.assertGreaterEqual(len(res.json()), 2)

    def test_create_and_delete_shape(self):
        payload = {
            "id": "custom-test-1",
            "name": "Test Bevel",
            "shape": "bevel",
            "radius": 32,
            "exponent": 0.5,
            "width": 280,
            "height": 200,
            "surfaceColor": "#18181B",
        }
        created = self.client.post("/api/shapes", json=payload)
        self.assertEqual(created.status_code, 201)
        deleted = self.client.delete("/api/shapes/custom-test-1")
        self.assertEqual(deleted.status_code, 200)


if __name__ == "__main__":
    unittest.main()
