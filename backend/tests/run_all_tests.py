"""
Master Test Runner for SOLAR SENTINEL AI
Runs all scientific, unit, and API integration test suites.
"""

import os
import sys

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath("."))

import unittest

def run_all():
    loader = unittest.TestLoader()
    start_dir = "backend/tests"
    suite = loader.discover(start_dir, pattern="test_*.py")
    
    runner = unittest.TextTestRunner(verbosity=2)
    result = runner.run(suite)
    
    print("\n" + "="*50)
    print(f"Total Tests Run: {result.testsRun}")
    print(f"Errors: {len(result.errors)}")
    print(f"Failures: {len(result.failures)}")
    print("="*50)
    
    if result.wasSuccessful():
        print("ALL TESTS PASSED! SCIENTIFIC VERIFICATION CONFIRMED.")
        return 0
    else:
        print("SOME TESTS FAILED.")
        return 1

if __name__ == "__main__":
    sys.exit(run_all())
