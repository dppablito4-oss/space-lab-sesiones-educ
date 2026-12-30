"""Mocked COM safety tests for backend/word_pdf.py."""
from pathlib import Path
import sys
import types
import unittest
from unittest.mock import MagicMock, patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
import word_pdf  # noqa: E402


class WordPdfTests(unittest.TestCase):
    def _make_fake_modules(self, *, fail_export=False):
        pythoncom = types.SimpleNamespace(
            CoInitialize=MagicMock(),
            CoUninitialize=MagicMock(),
        )
        document = MagicMock()
        if fail_export:
            document.ExportAsFixedFormat.side_effect = RuntimeError("Export failed")
        application = MagicMock()
        application.Documents.Open.return_value = document
        win32com_client = types.SimpleNamespace(DispatchEx=MagicMock(return_value=application))
        win32com = types.SimpleNamespace(client=win32com_client)
        return pythoncom, win32com, win32com_client, application, document

    def test_convert_disables_macros_and_closes_cleanly(self):
        pythoncom, win32com, win32com_client, app, doc = self._make_fake_modules()
        with patch.dict(
            sys.modules,
            {"pythoncom": pythoncom, "win32com": win32com, "win32com.client": win32com.client},
        ):
            word_pdf.convert_docx_to_pdf("in.docx", "out.pdf")

        pythoncom.CoInitialize.assert_called_once()
        win32com_client.DispatchEx.assert_called_once_with("Word.Application")
        self.assertIs(app.Visible, False)
        self.assertEqual(app.DisplayAlerts, 0)
        self.assertEqual(app.AutomationSecurity, 3)
        open_kwargs = app.Documents.Open.call_args.kwargs
        self.assertIs(open_kwargs["ConfirmConversions"], False)
        self.assertIs(open_kwargs["ReadOnly"], True)
        self.assertIs(open_kwargs["AddToRecentFiles"], False)
        self.assertIs(open_kwargs["NoEncodingDialog"], True)
        self.assertIs(open_kwargs["OpenAndRepair"], False)
        doc.ExportAsFixedFormat.assert_called_once()
        doc.Close.assert_called_once_with(0)
        app.Quit.assert_called_once_with(0)
        pythoncom.CoUninitialize.assert_called_once()

    def test_cleanup_runs_when_export_raises(self):
        pythoncom, win32com, _, app, doc = self._make_fake_modules(fail_export=True)
        with patch.dict(
            sys.modules,
            {"pythoncom": pythoncom, "win32com": win32com, "win32com.client": win32com.client},
        ):
            with self.assertRaisesRegex(RuntimeError, "Export failed"):
                word_pdf.convert_docx_to_pdf("in.docx", "out.pdf")

        doc.Close.assert_called_once_with(0)
        app.Quit.assert_called_once_with(0)
        pythoncom.CoUninitialize.assert_called_once()


if __name__ == "__main__":
    unittest.main()
