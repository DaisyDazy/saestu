package main

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"os"

	_ "github.com/lib/pq"
)

type SeedChild struct {
	Name          string  `json:"name"`
	NIK           string  `json:"nik"`
	Gender        string  `json:"gender"`
	BirthPlace    string  `json:"birthPlace"`
	BirthDate     string  `json:"birthDate"`
	BirthWeight   float64 `json:"birthWeight"`
	BirthHeight   float64 `json:"birthHeight"`
	ParentName    string  `json:"parentName"`
	ParentType    string  `json:"parentType"`
	Address       string  `json:"address"`
	Email         string  `json:"email"`
	Phone         string  `json:"phone"`
	AccountStatus string  `json:"accountStatus"`
}

type SeedMeasurement struct {
	ChildNIK          string  `json:"childNIK"`
	Date              string  `json:"date"`
	Weight            float64 `json:"weight"`
	Height            float64 `json:"height"`
	HeadCircumference float64 `json:"headCircumference"`
	Status            string  `json:"status"`
	Method            string  `json:"method"`
}

func main() {
	dbURL := os.Getenv("DATABASE_URL")
	if dbURL == "" {
		log.Fatal("DATABASE_URL required")
	}

	db, err := sql.Open("postgres", dbURL)
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	// Load seed data from JSON file
	seedFile, err := os.ReadFile("seed_data.json")
	if err != nil {
		log.Fatal(err)
	}

	var seedData struct {
		Children     []SeedChild       `json:"children"`
		Measurements []SeedMeasurement `json:"measurements"`
	}

	if err := json.Unmarshal(seedFile, &seedData); err != nil {
		log.Fatal(err)
	}

	// Migrate children
	childIDMap := make(map[string]int64) // NIK -> DB ID

	for _, c := range seedData.Children {
		query := `INSERT INTO children 
			(nik, name, gender, birth_date, birth_place, birth_weight_kg, birth_height_cm,
			 parent_name, parent_type, address, email, phone, account_status)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
			ON CONFLICT (nik) DO NOTHING
			RETURNING id`

		var id int64
		err := db.QueryRow(
			query,
			c.NIK, c.Name, c.Gender, c.BirthDate, c.BirthPlace,
			c.BirthWeight, c.BirthHeight, c.ParentName, c.ParentType,
			c.Address, c.Email, c.Phone, c.AccountStatus,
		).Scan(&id)

		if err == nil {
			childIDMap[c.NIK] = id
			log.Printf("✅ Migrated child: %s (ID: %d)", c.Name, id)
		} else if err != sql.ErrNoRows {
			log.Printf("❌ Failed to migrate child %s: %v", c.Name, err)
		} else {
			log.Printf("⏭️  Child %s already exists (NIK: %s)", c.Name, c.NIK)
		}
	}

	// Migrate measurements
	for _, m := range seedData.Measurements {
		childID, exists := childIDMap[m.ChildNIK]
		if !exists {
			// Try to find existing child by NIK
			err := db.QueryRow(`SELECT id FROM children WHERE nik = $1`, m.ChildNIK).Scan(&childID)
			if err != nil {
				log.Printf("⏭️  Skipping measurement for unknown NIK: %s", m.ChildNIK)
				continue
			}
		}

		// Calculate age
		var ageMonths int
		db.QueryRow(`SELECT calculate_age_months(birth_date) FROM children WHERE id = $1`, childID).Scan(&ageMonths)

		query := `INSERT INTO measurements 
			(child_id, device_id, measurement_date, age_months, weight_kg, height_cm, 
			 head_circumference_cm, status, method, source)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'mock')`

		_, err := db.Exec(
			query,
			childID, "SEED_DATA", m.Date, ageMonths, m.Weight, m.Height,
			m.HeadCircumference, m.Status, m.Method,
		)

		if err != nil {
			log.Printf("❌ Failed to migrate measurement: %v", err)
		} else {
			log.Printf("✅ Migrated measurement for child ID %d", childID)
		}
	}

	fmt.Println("\n🎉 Migration complete")
}
