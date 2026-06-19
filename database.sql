CREATE DATABASE IF NOT EXISTS ChatBotTests;
USE ChatBotTests;

CREATE TABLE IF NOT EXISTS Items (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  `desc` TEXT NOT NULL,
  PRIMARY KEY (id)
);

INSERT INTO Items (name, `desc`) VALUES
('Книга', 'Полезный предмет для чтения'),
('Ручка', 'Предмет для письма'),
('Ноутбук', 'Предмет для работы');
