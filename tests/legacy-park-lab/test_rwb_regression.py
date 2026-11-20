"""Executable regression tests for the real supplied PARK fixtures."""
import json
import pathlib
import tempfile
import unittest
import rwb_regression as lib

HERE=pathlib.Path(__file__).resolve().parent
SPEC=json.loads((HERE/'rjtc_test_cases.json').read_text())

class OfflineRegressionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.before=lib.load_park(HERE/'Flatland_lake_test.park')
        cls.after=lib.load_park(HERE/'Flatland_lake_test_results.park')

    def test_actual_park_expected_failures(self):
        report=lib.audit_all(self.before,self.after,SPEC,None)
        self.assertEqual(report['changesOutsideKnownCaseZones'],0)
        self.assertEqual(report['results']['RJTC01']['newSevereSharedEdges'],28)
        self.assertEqual(report['results']['RJTC02']['newSevereSharedEdges'],35)
        self.assertEqual(report['results']['RJTC03']['newSevereSharedEdges'],0)
        self.assertFalse(report['allChecksPass'])

    def test_real_park_smoothness_percentages(self):
        report=lib.audit_all(self.before,self.after,SPEC,None)['results']
        self.assertEqual(report['RJTC01']['smoothness']['fullRegion']['after']['misaligned'],61)
        self.assertEqual(report['RJTC02']['smoothness']['fullRegion']['after']['misaligned'],63)
        self.assertEqual(report['RJTC03']['smoothness']['fullRegion']['after']['misaligned'],0)
        self.assertEqual(report['RJTC01']['smoothness']['newlyMisaligned'],57)
        self.assertEqual(report['RJTC02']['smoothness']['newlyMisaligned'],53)
        self.assertEqual(report['RJTC01']['smoothness']['affectedVertices']['after']['misaligned'],58)
        self.assertEqual(report['RJTC02']['smoothness']['affectedVertices']['after']['misaligned'],54)
        self.assertFalse(report['RJTC01']['checks']['noNewMisalignedSharedVertices'])
        self.assertTrue(report['RJTC03']['checks']['noNewMisalignedSharedVertices'])

    def test_correct_rjtc03_passes(self):
        report=lib.audit_all(self.before,self.after,SPEC,['RJTC03'])
        self.assertTrue(report['allChecksPass'])
        self.assertEqual(report['results']['RJTC03']['changedTiles'],346)

    def test_rjtc01_connects_water_but_breaks_banks(self):
        r=lib.audit_all(self.before,self.after,SPEC,['RJTC01'])['results']['RJTC01']
        self.assertEqual(len(r['waterConnectivity']['18']['before']),2)
        self.assertEqual(len(r['waterConnectivity']['18']['candidate']),1)
        self.assertTrue(r['checks']['requiredWaterConnectivity'])
        self.assertFalse(r['checks']['noNewSevereSharedEdgeGaps'])
        self.assertEqual(r['originalWetWaterLevelChanges'],0)

    def test_empty_patch_requires_rjtc01_join(self):
        out=lib.patch_map(self.before,HERE/'sample_patch.json')
        r=lib.audit_all(self.before,out,SPEC,['RJTC01'])['results']['RJTC01']
        self.assertEqual(r['newSevereSharedEdges'],0)
        self.assertFalse(r['checks']['requiredWaterConnectivity'])

    def test_malformed_single_tile_patch_is_detected(self):
        original=int(self.before['bh'][100,70]); change=original-8 if original>=10 else original+8
        with tempfile.TemporaryDirectory() as tmp:
            path=pathlib.Path(tmp)/'patch.json'
            path.write_text(json.dumps({'tiles':[{'x':70,'y':100,'baseHeight':change}]}))
            out=lib.patch_map(self.before,path)
        r=lib.audit_all(self.before,out,SPEC,['RJTC01'])['results']['RJTC01']
        self.assertGreater(r['newSevereSharedEdges'],0)
        self.assertEqual(int(self.before['bh'][100,70]),original)

if __name__=='__main__':unittest.main()