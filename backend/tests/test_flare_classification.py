"""
Unit Tests for GOES X-ray Flare Classification
SOLAR SENTINEL AI - STARFORGE SW-2
"""

import os
import sys
sys.path.insert(0, os.path.abspath("."))

import unittest
from backend.app.services.noaa_service import calculate_goes_flare_class

class TestFlareClassification(unittest.TestCase):
    def test_a_class_flare(self):
        self.assertEqual(calculate_goes_flare_class(5e-8), "A5.0")
        self.assertEqual(calculate_goes_flare_class(1.2e-8), "A1.2")

    def test_b_class_flare(self):
        self.assertEqual(calculate_goes_flare_class(3.5e-7), "B3.5")
        self.assertEqual(calculate_goes_flare_class(9.9e-7), "B9.9")

    def test_c_class_flare(self):
        self.assertEqual(calculate_goes_flare_class(2.4e-6), "C2.4")
        self.assertEqual(calculate_goes_flare_class(8.0e-6), "C8.0")

    def test_m_class_flare(self):
        # M-class threshold: 1e-5 to 1e-4 W/m^2
        self.assertEqual(calculate_goes_flare_class(1.0e-5), "M1.0")
        self.assertEqual(calculate_goes_flare_class(5.4e-5), "M5.4")

    def test_x_class_flare(self):
        # X-class threshold: >= 1e-4 W/m^2
        self.assertEqual(calculate_goes_flare_class(1.0e-4), "X1.0")
        self.assertEqual(calculate_goes_flare_class(2.8e-4), "X2.8")

    def test_invalid_and_zero_flux(self):
        self.assertEqual(calculate_goes_flare_class(0.0), "Unknown")
        self.assertEqual(calculate_goes_flare_class(-1e-6), "Unknown")
        self.assertEqual(calculate_goes_flare_class(None), "Unknown")

if __name__ == "__main__":
    unittest.main()
