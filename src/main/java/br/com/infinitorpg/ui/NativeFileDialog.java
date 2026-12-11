package br.com.infinitorpg.ui;

import java.awt.FileDialog;
import java.awt.Frame;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;

public final class NativeFileDialog {
    private NativeFileDialog() {}

    public static Path save(String title, String extension, String initialName) {
        FileDialog dialog = new FileDialog((Frame) null, title, FileDialog.SAVE);
        try {
            String suffix = "." + extension;
            dialog.setFile(initialName + suffix);
            dialog.setVisible(true);
            File[] selection = dialog.getFiles();
            if (selection.length == 0) return null;
            Path path = selection[0].toPath();
            String name = path.getFileName().toString();
            return name.toLowerCase(Locale.ROOT).endsWith(suffix) ? path : path.resolveSibling(name + suffix);
        } finally {
            dialog.dispose();
        }
    }

    /** Opens a single-file picker. Call on the AWT event dispatch thread. */
    public static Path open(String title, String extension, Path initialDirectory) throws IOException {
        String suffix = "." + extension.toLowerCase(Locale.ROOT);
        FileDialog dialog = new FileDialog((Frame) null, title, FileDialog.LOAD);
        try {
            if (initialDirectory != null && Files.isDirectory(initialDirectory)) {
                dialog.setDirectory(initialDirectory.toString());
            }
            dialog.setFilenameFilter((directory, name) ->
                    name.toLowerCase(Locale.ROOT).endsWith(suffix));
            dialog.setVisible(true);

            File[] selection = dialog.getFiles();
            if (selection.length == 0) {
                return null;
            }
            File file = selection[0];
            if (!file.getName().toLowerCase(Locale.ROOT).endsWith(suffix)) {
                throw new IOException("Selecione um arquivo " + suffix + ".");
            }
            return file.toPath();
        } finally {
            dialog.dispose();
        }
    }
}
