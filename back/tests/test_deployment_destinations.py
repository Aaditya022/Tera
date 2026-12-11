"""No dependencies, database, credentials or network needed."""
import unittest
from app.deployment_destinations import allowed_http_destination, retired_host


class DeploymentDestinationTests(unittest.TestCase):
    def test_retired_destinations(self):
        for target in ('https://www.satisfecho.de/', 'https://X.Amvara.DE./reset',
                       'https://satisfecho%2ede', '//satisfecho.de', 'https://github.com/Satisfecho/pos/issues',
                       'https://amvara9/notify'):
            with self.subTest(target=target):
                self.assertFalse(allowed_http_destination(target))

    def test_independent_destinations(self):
        for target in ('https://github.com/Aaditya022/Tera', 'http://localhost:4202',
                       'https://customer.example.org/menu', 'https://notsatisfecho.de'):
            self.assertTrue(allowed_http_destination(target))

    def test_smtp_host(self):
        self.assertTrue(retired_host('smtp.satisfecho.de.'))
        self.assertFalse(retired_host('localhost'))
