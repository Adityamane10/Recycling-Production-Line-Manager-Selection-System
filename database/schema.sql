CREATE DATABASE IF NOT EXISTS candidate_ranking;
USE candidate_ranking;

CREATE TABLE candidates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone VARCHAR(20),
    years_experience INT NOT NULL,
    education VARCHAR(100),
    current_position VARCHAR(100),
    skills TEXT,
    certifications TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE evaluations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    candidate_id INT NOT NULL,
    crisis_management_score DECIMAL(5,2) NOT NULL,
    crisis_management_feedback TEXT,
    sustainability_score DECIMAL(5,2) NOT NULL,
    sustainability_feedback TEXT,
    team_motivation_score DECIMAL(5,2) NOT NULL,
    team_motivation_feedback TEXT,
    overall_score DECIMAL(5,2) GENERATED ALWAYS AS (
        (crisis_management_score + sustainability_score + team_motivation_score) / 3
    ) STORED,
    evaluated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);

CREATE TABLE rankings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    candidate_id INT NOT NULL UNIQUE,
    rank_position INT NOT NULL,
    overall_score DECIMAL(5,2) NOT NULL,
    crisis_score DECIMAL(5,2) NOT NULL,
    sustainability_score DECIMAL(5,2) NOT NULL,
    motivation_score DECIMAL(5,2) NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id) ON DELETE CASCADE
);

DELIMITER //
CREATE TRIGGER update_rankings_after_evaluation
AFTER INSERT ON evaluations
FOR EACH ROW
BEGIN
    INSERT INTO rankings (
        candidate_id, 
        rank_position, 
        overall_score,
        crisis_score,
        sustainability_score,
        motivation_score
    )
    VALUES (
        NEW.candidate_id,
        0,
        NEW.overall_score,
        NEW.crisis_management_score,
        NEW.sustainability_score,
        NEW.team_motivation_score
    )
    ON DUPLICATE KEY UPDATE
        overall_score = NEW.overall_score,
        crisis_score = NEW.crisis_management_score,
        sustainability_score = NEW.sustainability_score,
        motivation_score = NEW.team_motivation_score;
    
    SET @rank = 0;
    UPDATE rankings
    SET rank_position = (@rank := @rank + 1)
    ORDER BY overall_score DESC;
END//
DELIMITER ;

CREATE INDEX idx_candidate_experience ON candidates(years_experience);
CREATE INDEX idx_evaluation_candidate ON evaluations(candidate_id);
CREATE INDEX idx_ranking_score ON rankings(overall_score DESC);
