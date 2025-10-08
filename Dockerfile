# Imagen base: Nginx ligera
FROM nginx:1.27-alpine

# Elimina la configuración por defecto
RUN rm -f /etc/nginx/conf.d/default.conf

# Copia nuestra configuración personalizada
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia los archivos del proyecto al directorio raíz de Nginx
COPY index.html /usr/share/nginx/html/index.html
COPY app.js /usr/share/nginx/html/app.js

# Expone el puerto 80
EXPOSE 80

