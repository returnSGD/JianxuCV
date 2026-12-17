using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Reflection;

internal static class Program
{
    private const string Origin = "https://jianxucv.local/";
    private const string Title = "简序 JianxuCV · 简历工作台";

    [STAThread]
    private static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        bool test = args is ["--smoke-test"];
        string profile = test ? Path.Combine(Path.GetTempPath(), $"JianxuCV-test-{Guid.NewGuid():N}")
            : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "JianxuCV", "Profile");
        using var window = new Form {
            Text = Title, Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath),
            StartPosition = FormStartPosition.CenterScreen, Width = 1440, Height = 960,
            MinimumSize = new Size(760, 540), WindowState = test ? FormWindowState.Normal : FormWindowState.Maximized,
            ShowInTaskbar = !test, Opacity = test ? 0 : 1
        };
        using var view = new WebView2 { Dock = DockStyle.Fill };
        window.Controls.Add(view);
        int result = test ? 1 : 0;
        window.Shown += async (_, _) =>
        {
            try
            {
                var env = await CoreWebView2Environment.CreateAsync(null, profile).WaitAsync(TimeSpan.FromSeconds(40));
                await view.EnsureCoreWebView2Async(env).WaitAsync(TimeSpan.FromSeconds(40));
                var core = view.CoreWebView2;
                core.AddWebResourceRequestedFilter(Origin + "*", CoreWebView2WebResourceContext.All);
                core.WebResourceRequested += (_, e) => Serve(env, e);
                core.NavigationStarting += (_, e) => e.Cancel = !e.Uri.StartsWith(Origin, StringComparison.OrdinalIgnoreCase);
                core.NewWindowRequested += (_, e) =>
                {
                    e.Handled = true;
                    if (!e.IsUserInitiated || e.Uri is not ("https://x.com/Sundayai_" or "mailto:sunday.xu@ttcadvisory.com"))
                        return;
                    try
                    {
                        System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo(e.Uri) { UseShellExecute = true });
                    }
                    catch (System.ComponentModel.Win32Exception)
                    {
                        MessageBox.Show("无法打开默认程序，请复制地址。\n" + e.Uri, Title);
                    }
                };
                core.Settings.IsPasswordAutosaveEnabled = false;
                core.Settings.IsGeneralAutofillEnabled = false;
                var ready = new TaskCompletionSource<bool>(TaskCreationOptions.RunContinuationsAsynchronously);
                core.NavigationCompleted += (_, e) => ready.TrySetResult(e.IsSuccess);
                core.Navigate(Origin + "index.html");
                if (!await ready.Task.WaitAsync(TimeSpan.FromSeconds(20)))
                    throw new InvalidOperationException("无法加载内置编辑器。");
                if (!test) return;
                var check = await core.ExecuteScriptAsync(
                    "document.title.includes('JianxuCV') && document.querySelector('.brand img').naturalWidth>0 && catalog.length>=33 && palettes.length>=19 && !!document.querySelector('#pages .paper .entry')"
                ).WaitAsync(TimeSpan.FromSeconds(10));
                if (check != "true") throw new InvalidOperationException("编辑器初始化检测未通过。");
                string file = Path.GetFullPath("smoke.pdf");
                var print = env.CreatePrintSettings();
                print.PageWidth = 210 / 25.4;
                print.PageHeight = 297 / 25.4;
                print.MarginTop = print.MarginBottom = print.MarginLeft = print.MarginRight = 0;
                print.ShouldPrintBackgrounds = true;
                if (!await core.PrintToPdfAsync(file, print).WaitAsync(TimeSpan.FromSeconds(30)) || new FileInfo(file).Length < 10000)
                    throw new InvalidOperationException("PDF 输出检测未通过。");
                result = 0;
                window.Close();
            }
            catch (Exception ex)
            {
                result = 1;
                if (test) File.WriteAllText("smoke-error.txt", ex.ToString());
                else MessageBox.Show("启动失败，请检查 Microsoft Edge WebView2 运行时。\n" + ex.Message, Title);
                window.Close();
            }
        };
        Application.Run(window);
        return result;
    }

    private static void Serve(CoreWebView2Environment env, CoreWebView2WebResourceRequestedEventArgs e)
    {
        var path = new Uri(e.Request.Uri).AbsolutePath;
        var content = Assembly.GetExecutingAssembly().GetManifestResourceStream("web" + path);
        if (content is null)
        {
            e.Response = env.CreateWebResourceResponse(null, 404, "Not Found", "");
            return;
        }
        var mime = Path.GetExtension(path) switch {
            ".html" => "text/html", ".css" => "text/css", ".js" => "text/javascript",
            ".svg" => "image/svg+xml", _ => "application/octet-stream"
        };
        e.Response = env.CreateWebResourceResponse(content, 200, "OK",
            $"Content-Type: {mime}; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff");
    }
}
