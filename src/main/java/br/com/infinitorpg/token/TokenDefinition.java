package br.com.infinitorpg.token;
public record TokenDefinition(String id, String name, String imageFileName, float height) {
    public TokenDefinition {
        if(id == null || id.isBlank() || name == null || name.isBlank() || imageFileName == null || imageFileName.isBlank())
            throw new IllegalArgumentException("Identificador, nome e imagem sao obrigatorios.");
        if(!Float.isFinite(height) || height <= 0 || height > 20)
            throw new IllegalArgumentException("Altura deve estar entre 0 e 20 metros.");
    }
}
